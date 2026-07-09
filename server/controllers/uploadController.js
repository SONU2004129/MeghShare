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
    let storageURL;
    const existingFile = await File.findOne({ sha256Hash }).lean();

    if (existingFile) {
      // Reuse the existing blob URL — no need to upload again
      storageURL = existingFile.storageURL;
    } else {
      // ── 3. Upload to Vercel Blob ─────────────────────────────────────
      const storedName = generateStoredFilename(file.originalname);
      const blob = await put(storedName, buffer, {
        access: 'private',
        token: process.env.BLOB_READ_WRITE_TOKEN,
      });
      storageURL = blob.url;
    }

    // ── 4. Generate a unique stored filename for this DB record ──────────
    const storedFilename = generateStoredFilename(file.originalname);

    // ── 5. Save to MongoDB ───────────────────────────────────────────────
    const newFile = await File.create({
      originalFilename,
      storedFilename,
      extension,
      mimeType,
      size,
      sha256Hash,
      uploaderName,
      storageURL,
      category,
    });

    // ── 6. Respond ───────────────────────────────────────────────────────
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
