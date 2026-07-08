import { nanoid } from 'nanoid';

/**
 * Generate a unique stored filename by prepending a nanoid to the sanitized
 * original name.  Example: "aB3kZ1_my_report.pdf"
 *
 * @param {string} originalFilename - The user-supplied filename.
 * @returns {string} A collision-resistant stored filename.
 */
export function generateStoredFilename(originalFilename) {
  const id = nanoid(6);
  const sanitized = sanitizeFilename(originalFilename);
  return `${id}_${sanitized}`;
}

/**
 * Sanitize a filename by stripping path traversal sequences and any characters
 * that aren't alphanumeric, dots, hyphens, or underscores.
 *
 * @param {string} filename - Raw filename from the upload.
 * @returns {string} Safe filename suitable for storage.
 */
export function sanitizeFilename(filename) {
  if (!filename || typeof filename !== 'string') return 'unnamed_file';

  // Strip any directory components (Unix & Windows paths)
  let safe = filename.replace(/^.*[\\/]/, '');

  // Remove path traversal patterns
  safe = safe.replace(/\.\./g, '');

  // Keep only safe characters: letters, digits, dots, hyphens, underscores
  safe = safe.replace(/[^a-zA-Z0-9.\-_]/g, '_');

  // Collapse multiple underscores
  safe = safe.replace(/_{2,}/g, '_');

  // Trim leading/trailing underscores and dots (avoids hidden files)
  safe = safe.replace(/^[_.]+|[_.]+$/g, '');

  return safe || 'unnamed_file';
}

/**
 * Format byte count into a human-readable string.
 *
 * @param {number} bytes - Size in bytes.
 * @returns {string} e.g. "1.23 MB"
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';

  const units = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const size = parseFloat((bytes / Math.pow(k, i)).toFixed(2));

  return `${size} ${units[i]}`;
}

/**
 * Extract the file extension (lowercase, no dot) from a filename.
 *
 * @param {string} filename - e.g. "report.PDF"
 * @returns {string} e.g. "pdf"
 */
export function getExtension(filename) {
  if (!filename || typeof filename !== 'string') return '';

  const dotIndex = filename.lastIndexOf('.');
  if (dotIndex === -1 || dotIndex === filename.length - 1) return '';

  return filename.slice(dotIndex + 1).toLowerCase();
}
