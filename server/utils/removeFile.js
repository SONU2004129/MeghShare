import mongoose from 'mongoose';
import { del, BlobNotFoundError } from '@vercel/blob';
import File from '../models/File.js';

export const Activity = mongoose.model('AdminActivity', new mongoose.Schema({
  fileId: String, filename: String, outcome: String, time: { type: Date, default: Date.now },
}));

export async function removeFile(fileId, erase = del) {
  let filename;
  const log = (outcome, session) => Activity.create([{ fileId, filename, outcome }], { session });
  let failure = 'database';
  try {
    const plan = await File.db.transaction(async session => {
      const file = await File.findById(fileId).session(session);
      if (!file) {
        await log('absent', session);
        return { outcome: 'absent' };
      }
      filename = file.originalFilename;
      // Write to a surviving reference to conflict with concurrent removals.
      // Duplicate uploads also write to the reference they copy.
      const peer = await File.updateOne({ storageURL: file.storageURL, _id: { $ne: fileId } },
        { $inc: { referenceVersion: 1 } }, { session });
      if (peer.matchedCount) {
        await File.deleteOne({ _id: fileId }, { session });
        await log('shared', session);
        return { outcome: 'shared' };
      }
      await File.updateOne({ _id: fileId }, { $set: { pending: true } }, { session });
      await log('pending', session);
      return { url: file.storageURL };
    });
    if (plan.outcome) return plan.outcome;

    // Never run external side effects in a retryable Mongo transaction.
    failure = 'blob';
    let outcome = 'deleted';
    try {
      await erase(plan.url);
    } catch (error) {
      if (!(error instanceof BlobNotFoundError)) throw error;
      outcome = 'missing';
    }
    failure = 'database';
    await File.db.transaction(async session => {
      await File.deleteOne({ _id: fileId, pending: true, storageURL: plan.url }, { session });
      await log(outcome, session);
    });
    return outcome;
  } catch {
    await log(failure).catch(() => {});
    return failure;
  }
}
