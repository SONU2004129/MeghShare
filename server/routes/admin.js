import express from 'express';
import mongoose from 'mongoose';
import { createHash, randomBytes } from 'node:crypto';
import { verify } from '../utils/password.js';
import connectDB from '../config/db.js';
import File from '../models/File.js';
import Counter from '../models/Counter.js';
import { removeFile } from '../utils/removeFile.js';

const hour = 3600000;
const digest = value => createHash('sha256').update(value).digest('hex');
export const Access = mongoose.model('AdminAccess', new mongoose.Schema({
  _id: String, attempts: Number, expires: { type: Date, expires: 0 },
}));

const router = express.Router();
const run = handler => (req, res, next) => handler(req, res, next).catch(next);

// Mounted before public CORS. Cross-origin scripts cannot send this custom
// header without a successful preflight. Reject preflights here.
router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.method !== 'GET' && (req.get('X-MeghShare') !== 'admin' ||
      !req.is('application/json') || ['cross-site', 'same-site'].includes(req.get('Sec-Fetch-Site')))) {
    return res.sendStatus(403);
  }
  next();
});
router.use(express.json({ limit: '4kb' }));
router.use(run(async (req, res, next) => {
  const secure = !!process.env.VERCEL || process.env.NODE_ENV === 'production';
  req.cookieName = secure ? '__Host-meghadmin' : 'meghadmin';
  req.options = { secure, path: '/', httpOnly: true, sameSite: 'strict' };
  const token = req.headers.cookie?.split(/;\s*/).find(c => c.startsWith(req.cookieName + '='))?.split('=')[1];
  const login = req.method === 'POST' && req.path === '/login';
  if (!login && !/^[a-f0-9]{64}$/.test(token)) return res.sendStatus(401);
  await connectDB();
  if (login) return next();
  req.key = digest(token + process.env.ADMIN_PASSWORD_HASH);
  const session = await Access.findOne({ _id: req.key, expires: { $gt: new Date() } });
  if (!session) return res.sendStatus(401);
  req.expires = session.expires;
  next();
}));

router.post('/login', run(async (req, res) => {
  const password = req.body?.password;
  if (typeof password !== 'string' || !password.length || password.length > 256) return res.sendStatus(400);
  const now = Date.now();
  const window = hour / 4;
  const bucket = Math.floor(now / window);
  for (const [name, limit] of [[digest(req.ip), 5], ['global', 40]]) {
    const record = await Access.findOneAndUpdate({ _id: name + ':' + bucket }, {
      $inc: { attempts: 1 }, $setOnInsert: { expires: new Date((bucket + 1) * window) },
    }, { upsert: true, new: true });
    if (record.attempts > limit) return res.sendStatus(429);
  }
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!await verify(password, hash)) return res.sendStatus(401);
  const token = randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + hour);
  await Access.create({ _id: digest(token + hash), expires });
  res.cookie(req.cookieName, token, { ...req.options, maxAge: hour }).json({ expires });
}));

router.get('/session', (req, res) => res.json({ expires: req.expires }));
router.post('/logout', run(async (req, res) => {
  await Access.deleteOne({ _id: req.key });
  res.clearCookie(req.cookieName, req.options).sendStatus(204);
}));

router.get('/files', run(async (req, res) => {
  const { q = '', type = '', sort = 'newest', page = '1' } = req.query;
  const orders = { newest: { uploadDate: -1 }, oldest: { uploadDate: 1 }, largest: { size: -1 }, smallest: { size: 1 } };
  if ([q, type, sort, page].some(v => typeof v !== 'string') || q.length > 255 ||
      !/^[a-z0-9]{0,20}$/.test(type) || !Object.hasOwn(orders, sort) || !/^[1-9]\d{0,6}$/.test(page)) {
    return res.sendStatus(400);
  }
  const filter = type ? { extension: type } : {};
  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ originalFilename: regex }, { uploaderName: regex }];
  }
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const [files, count, types, visitors, uploads, storage, total] = await Promise.all([
    File.find(filter, 'originalFilename extension size uploaderName uploadDate pending')
      .sort({ ...orders[sort], _id: 1 }).skip((page - 1) * 20).limit(20).lean(),
    File.countDocuments(filter), File.distinct('extension'), Counter.getValue(),
    File.countDocuments({ uploadDate: { $gte: today } }),
    File.aggregate([{ $group: { _id: '$storageURL', bytes: { $first: '$size' } } },
      { $group: { _id: null, bytes: { $sum: '$bytes' } } }]),
    File.countDocuments(),
  ]);
  res.json({ files, pages: Math.ceil(count / 20), types, visitors, uploads, bytes: storage[0]?.bytes || 0, total });
}));

router.post('/delete', run(async (req, res) => {
  const { ids, confirmation } = req.body;
  if (!Array.isArray(ids) || !ids.length || ids.length > 20 || new Set(ids).size !== ids.length ||
      ids.some(id => typeof id !== 'string' || !/^[a-f0-9]{24}$/.test(id)) ||
      (ids.length > 1 && confirmation !== 'DELETE') ||
      Object.keys(req.body).some(k => !['ids', 'confirmation'].includes(k))) return res.sendStatus(400);
  const results = [];
  for (const id of ids) results.push({ id, outcome: await removeFile(id) });
  res.json({ results });
}));

router.use((err, req, res, next) => res.sendStatus(err.status === 400 ? 400 : 503));
export default router;
