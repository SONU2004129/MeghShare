export const API_BASE = '/api';

export const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB

export const ALLOWED_EXTENSIONS = {
  Documents: ['pdf', 'docx', 'txt', 'md'],
  Programming: ['java', 'kt', 'py', 'c', 'cpp', 'js', 'html', 'css', 'json', 'apk'],
  Images: ['png', 'jpg', 'jpeg', 'webp', 'gif'],
};

export const ALL_EXTENSIONS = Object.values(ALLOWED_EXTENSIONS).flat();

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'largest', label: 'Largest First' },
  { value: 'smallest', label: 'Smallest First' },
  { value: 'mostDownloaded', label: 'Most Downloaded' },
  { value: 'alphabetical', label: 'Alphabetical' },
];

export const CATEGORIES = ['All', 'Documents', 'Programming', 'Images'];

export const ACCEPT_TYPES = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'text/plain': ['.txt', '.java', '.kt', '.c', '.cpp', '.py', '.js', '.html', '.css', '.json'],
  'text/markdown': ['.md'],
  'text/x-java-source': ['.java'],
  'text/x-kotlin': ['.kt'],
  'text/x-python': ['.py'],
  'text/x-c': ['.c'],
  'text/x-c++src': ['.cpp'],
  'text/javascript': ['.js'],
  'text/html': ['.html'],
  'text/css': ['.css'],
  'application/json': ['.json'],
  'application/vnd.android.package-archive': ['.apk'],
  'application/octet-stream': ['.apk', '.java', '.kt', '.py', '.c', '.cpp'],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/webp': ['.webp'],
  'image/gif': ['.gif'],
};

export const LANGUAGE_MAP = {
  kt: 'kotlin',
  js: 'javascript',
  py: 'python',
  java: 'java',
  c: 'c',
  cpp: 'cpp',
  html: 'html',
  css: 'css',
  json: 'json',
};
