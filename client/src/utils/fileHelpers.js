import { formatDistanceToNow, format } from 'date-fns';
import { ALLOWED_EXTENSIONS } from './constants';

export function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const size = (bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1);
  return `${size} ${units[i]}`;
}

export function formatDate(dateString) {
  const date = new Date(dateString);
  return formatDistanceToNow(date, { addSuffix: true });
}

export function formatDateFull(dateString) {
  const date = new Date(dateString);
  return format(date, 'PPpp');
}

export function getFileExtension(filename) {
  return filename.split('.').pop().toLowerCase();
}

export function getFileIcon(extension) {
  const ext = extension.toLowerCase();
  if (ALLOWED_EXTENSIONS.Documents.includes(ext)) return 'FileText';
  if (ALLOWED_EXTENSIONS.Programming.includes(ext)) return 'Code';
  if (ALLOWED_EXTENSIONS.Images.includes(ext)) return 'Image';
  return 'File';
}

export function getFileCategory(extension) {
  const ext = extension.toLowerCase();
  if (ALLOWED_EXTENSIONS.Documents.includes(ext)) return 'Documents';
  if (ALLOWED_EXTENSIONS.Programming.includes(ext)) return 'Programming';
  if (ALLOWED_EXTENSIONS.Images.includes(ext)) return 'Images';
  return 'Unknown';
}

export function getCategoryColor(category) {
  const colors = { Documents: 'text-blue-500', Programming: 'text-emerald-500', Images: 'text-violet-500', Unknown: 'text-gray-500' };
  return colors[category] || colors.Unknown;
}

export function getCategoryBgColor(category) {
  const colors = {
    Documents: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    Programming: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    Images: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
    Unknown: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
  };
  return colors[category] || colors.Unknown;
}

export function getCategoryIconColor(category) {
  const colors = {
    Documents: 'text-blue-500 dark:text-blue-400',
    Programming: 'text-emerald-500 dark:text-emerald-400',
    Images: 'text-violet-500 dark:text-violet-400',
    Unknown: 'text-gray-500 dark:text-gray-400',
  };
  return colors[category] || colors.Unknown;
}

export function isPreviewable(extension) {
  const ext = extension.toLowerCase();
  return ['png','jpg','jpeg','webp','gif','pdf','txt','md','java','py','c','cpp','js','html','css','json'].includes(ext);
}

export function getPreviewType(extension) {
  const ext = extension.toLowerCase();
  if (['png','jpg','jpeg','webp','gif'].includes(ext)) return 'image';
  if (ext === 'pdf') return 'pdf';
  if (ext === 'md') return 'markdown';
  if (ext === 'txt') return 'text';
  if (['java','py','c','cpp','js','html','css','json'].includes(ext)) return 'code';
  return 'unknown';
}
