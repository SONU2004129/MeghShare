import multer from 'multer';

/**
 * Global Express error handler.
 *
 * Catches and normalises errors from multer, Mongoose validation, and
 * any unhandled exceptions into a consistent JSON envelope:
 *   { success: false, error: '...' }
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  // Log full error in development for debugging
  if (process.env.NODE_ENV !== 'production') {
    console.error('🔴 Error:', err);
  }

  // ── Multer errors (file too large, unexpected field, etc.) ──────────────
  if (err instanceof multer.MulterError) {
    const multerMessages = {
      LIMIT_FILE_SIZE: 'File is too large. Maximum allowed size is 25 MB.',
      LIMIT_FILE_COUNT: 'Too many files. Only one file can be uploaded at a time.',
      LIMIT_UNEXPECTED_FILE: 'Unexpected file field. Use the field name "file".',
      LIMIT_PART_COUNT: 'Too many parts in the multipart request.',
      LIMIT_FIELD_KEY: 'Field name is too long.',
      LIMIT_FIELD_VALUE: 'Field value is too long.',
      LIMIT_FIELD_COUNT: 'Too many fields in the request.',
    };

    return res.status(400).json({
      success: false,
      error: multerMessages[err.code] || `Upload error: ${err.message}`,
    });
  }

  // ── Mongoose validation errors ─────────────────────────────────────────
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      error: `Validation failed: ${messages.join('. ')}`,
    });
  }

  // ── Mongoose CastError (invalid ObjectId, etc.) ────────────────────────
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: `Invalid ${err.path}: "${err.value}".`,
    });
  }

  // ── Mongoose duplicate key error ───────────────────────────────────────
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {}).join(', ');
    return res.status(409).json({
      success: false,
      error: `Duplicate value for field: ${field}.`,
    });
  }

  // ── Generic / unknown errors ───────────────────────────────────────────
  const statusCode = err.statusCode || 500;
  const message =
    process.env.NODE_ENV === 'production'
      ? 'An unexpected error occurred. Please try again later.'
      : err.message || 'Internal Server Error';

  return res.status(statusCode).json({
    success: false,
    error: message,
  });
}
