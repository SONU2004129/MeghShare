import {
  ALLOWED_TYPES,
  BLOCKED_EXTENSIONS,
  MAX_FILE_SIZE,
  isAllowedType,
} from '../utils/allowedTypes.js';
import { sanitizeFilename, getExtension } from '../utils/fileHelpers.js';

/**
 * Express middleware that validates an uploaded file after multer has parsed it.
 *
 * Checks:
 * 1. File exists on the request
 * 2. Extension is in the allowed list
 * 3. Extension is NOT in the blocked list
 * 4. MIME type matches the extension's expected MIME types
 * 5. File size is within the 25 MB limit
 *
 * On success, attaches `req.validatedFile` with sanitized metadata.
 */
export function fileValidator(req, res, next) {
  try {
    // 1. Check file exists
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file provided. Please attach a file to upload.',
      });
    }

    const { originalname, mimetype, size, buffer } = req.file;

    // 2. Extract and validate extension
    const extension = getExtension(originalname);
    if (!extension) {
      return res.status(400).json({
        success: false,
        error: 'File must have a valid extension.',
      });
    }

    // 3. Check blocked list first
    if (BLOCKED_EXTENSIONS.includes(extension)) {
      return res.status(400).json({
        success: false,
        error: `File type ".${extension}" is blocked for security reasons.`,
      });
    }

    // 4. Check extension is in the allowed list
    if (!ALLOWED_TYPES[extension]) {
      return res.status(400).json({
        success: false,
        error: `File type ".${extension}" is not supported. Allowed types: ${Object.keys(ALLOWED_TYPES).join(', ')}`,
      });
    }

    // 5. Validate MIME type matches extension
    if (!isAllowedType(extension, mimetype)) {
      return res.status(400).json({
        success: false,
        error: `MIME type "${mimetype}" does not match the expected types for ".${extension}" files.`,
      });
    }

    // 6. Check file size
    if (size > MAX_FILE_SIZE) {
      return res.status(400).json({
        success: false,
        error: `File size (${(size / 1024 / 1024).toFixed(2)} MB) exceeds the 25 MB limit.`,
      });
    }

    // 7. Sanitize filename and attach validated info
    const sanitized = sanitizeFilename(originalname);

    req.validatedFile = {
      originalFilename: sanitized,
      extension,
      mimeType: mimetype,
      size,
      buffer,
    };

    next();
  } catch (err) {
    next(err);
  }
}
