/**
 * File-type whitelist, category mapping, and size limits.
 *
 * Every allowed extension maps to its valid MIME types and a human-readable
 * category used for filtering on the frontend.
 */

// ── Allowed Types ───────────────────────────────────────────────────────────────

export const ALLOWED_TYPES = {
  // Documents
  pdf:  { mimeTypes: ['application/pdf'], category: 'Documents' },
  docx: { mimeTypes: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'], category: 'Documents' },
  txt:  { mimeTypes: ['text/plain'], category: 'Documents' },
  md:   { mimeTypes: ['text/markdown', 'text/plain', 'application/octet-stream'], category: 'Documents' },

  // Programming
  java: { mimeTypes: ['text/x-java-source', 'text/x-java', 'text/plain', 'application/octet-stream'], category: 'Programming' },
  kt:   { mimeTypes: ['text/x-kotlin', 'text/plain', 'application/octet-stream'], category: 'Programming' },
  py:   { mimeTypes: ['text/x-python', 'text/x-script.python', 'text/plain', 'application/octet-stream'], category: 'Programming' },
  c:    { mimeTypes: ['text/x-c', 'text/plain', 'application/octet-stream'], category: 'Programming' },
  cpp:  { mimeTypes: ['text/x-c++src', 'text/x-c', 'text/plain', 'application/octet-stream'], category: 'Programming' },
  js:   { mimeTypes: ['application/javascript', 'text/javascript', 'text/plain', 'application/octet-stream'], category: 'Programming' },
  html: { mimeTypes: ['text/html', 'text/plain', 'application/octet-stream'], category: 'Programming' },
  css:  { mimeTypes: ['text/css', 'text/plain', 'application/octet-stream'], category: 'Programming' },
  json: { mimeTypes: ['application/json', 'text/plain', 'application/octet-stream'], category: 'Programming' },
  apk:  { mimeTypes: ['application/vnd.android.package-archive', 'application/octet-stream'], category: 'Programming' },

  // Images
  png:  { mimeTypes: ['image/png'], category: 'Images' },
  jpg:  { mimeTypes: ['image/jpeg'], category: 'Images' },
  jpeg: { mimeTypes: ['image/jpeg'], category: 'Images' },
  webp: { mimeTypes: ['image/webp'], category: 'Images' },
  gif:  { mimeTypes: ['image/gif'], category: 'Images' },
};

// ── Blocked Extensions ──────────────────────────────────────────────────────────

export const BLOCKED_EXTENSIONS = ['exe', 'bat', 'cmd', 'dll', 'msi', 'sh'];

// ── Max File Size (25 MB) ───────────────────────────────────────────────────────

export const MAX_FILE_SIZE = 25 * 1024 * 1024;

// ── Helper Functions ────────────────────────────────────────────────────────────

/**
 * Get the category for a given file extension.
 * @param {string} extension - Lowercase extension without dot (e.g. 'pdf').
 * @returns {string} Category name or 'Unknown'.
 */
export function getCategory(extension) {
  const entry = ALLOWED_TYPES[extension?.toLowerCase()];
  return entry ? entry.category : 'Unknown';
}

/**
 * Check whether an extension + MIME type combination is allowed.
 * @param {string} extension - Lowercase extension without dot.
 * @param {string} mimeType  - MIME type reported by the client/multer.
 * @returns {boolean}
 */
export function isAllowedType(extension, mimeType) {
  const ext = extension?.toLowerCase();
  const entry = ALLOWED_TYPES[ext];

  if (!entry) return false;
  return entry.mimeTypes.includes(mimeType);
}
