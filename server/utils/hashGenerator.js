import { createHash } from 'crypto';

/**
 * Generate a SHA-256 hex digest from a buffer.
 * Used for content-based deduplication — identical files produce the same hash.
 *
 * @param {Buffer} buffer - File content buffer.
 * @returns {string} Lowercase hex-encoded SHA-256 hash.
 */
export function generateHash(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}
