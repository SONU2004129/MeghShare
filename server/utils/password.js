import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
export async function passwordHash(password, salt = randomBytes(16).toString('hex')) {
  const key = await derive(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 ** 2 });
  return ['scrypt', salt, key.toString('hex')].join(':');
}

export async function verify(password, hash) {
  if (!/^scrypt:[0-9a-f]{32}:[0-9a-f]{128}$/.test(hash)) throw Error('Configuration missing');
  return timingSafeEqual(Buffer.from(hash), Buffer.from(await passwordHash(password, hash.split(':')[1])));
}
