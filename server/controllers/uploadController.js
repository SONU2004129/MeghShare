import { put } from '@vercel/blob';
import File from '../models/File.js';
import { generateHash } from '../utils/hashGenerator.js';
import { generateStoredFilename, getExtension } from '../utils/fileHelpers.js';
import { getCategory } from '../utils/allowedTypes.js';

/**
 * Handle file upload.
 *
 * Flow:
 * 1. Extract file buffer + metadata (multer already parsed the multipart body).
 * 2. Compute SHA-256 hash for content-based deduplication.
 * 3. If an identical file (same hash) already exists in the DB, reuse its
 *    Vercel Blob URL — avoids paying for duplicate storage.
 * 4. Otherwise, upload the buffer to Vercel Blob.
 * 5. Persist a new File document in MongoDB.
 * 6. Return the file metadata to the client.
 */
export async function uploadFile(req, res, next) {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({
        success: false,
        error: 'No file provided.',
      });
    }

    const uploaderName = req.body.uploaderName?.trim() || 'Anonymous';
    const originalFilename = req.validatedFile?.originalFilename || file.originalname;
    const extension = getExtension(file.originalname);
    const category = getCategory(extension);
    const mimeType = file.mimetype;
    const size = file.size;
    const buffer = file.buffer;

    // ── 1. Hash for deduplication ────────────────────────────────────────
    const sha256Hash = generateHash(buffer);

    // ── 2. Check for existing file with same content ─────────────────────
    const metadata = {
      originalFilename, storedFilename: generateStoredFilename(file.originalname),
      extension, mimeType, size, sha256Hash, uploaderName, category,
    };
    const source = { sha256Hash, pending: { $ne: true } };
    let newFile;
    if (await File.exists(source)) {
      newFile = await File.db.transaction(async session => {
        const existing = await File.findOneAndUpdate(source,
          { $inc: { referenceVersion: 1 } }, { session });
        if (!existing) return null;
        return new File({ ...metadata, storageURL: existing.storageURL }).save({ session });
      });
    }
    if (!newFile) {
      const blob = await put(generateStoredFilename(file.originalname), buffer, {
        access: 'public', token: process.env.BLOB_READ_WRITE_TOKEN,
      });
      newFile = await File.create({ ...metadata, storageURL: blob.url });
    }

    return res.status(201).json({
      success: true,
      file: {
        id: newFile._id,
        originalFilename: newFile.originalFilename,
        storageURL: newFile.storageURL,
        size: newFile.size,
        category: newFile.category,
      },
    });
  } catch (err) {
    next(err);
  }
}
