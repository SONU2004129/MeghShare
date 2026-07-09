import { Router } from 'express';
import {
  getFiles,
  getFileById,
  downloadFile,
  serveFile,
  getPreviewData,
  getStats,
} from '../controllers/fileController.js';

const router = Router();

/**
 * GET /api/stats
 * Aggregate statistics (total files, size, downloads, category breakdown).
 * Placed before /:id routes so "stats" isn't mistaken for a file ID.
 */
router.get('/stats', getStats);

/**
 * GET /api/files
 * Paginated file listing with search, category filter, and sort.
 */
router.get('/files', getFiles);

/**
 * GET /api/files/:id
 * Single file metadata.
 */
router.get('/files/:id', getFileById);

/**
 * GET /api/files/:id/download
 * Increment download counter and redirect to Vercel Blob URL.
 */
router.get('/files/:id/download', downloadFile);

/**
 * GET /api/files/:id/serve
 * Serve raw file content inline (proxy from private Vercel Blob).
 */
router.get('/files/:id/serve', serveFile);

/**
 * GET /api/files/:id/preview
 * Preview data — text content for code/text files, URL for images/PDFs.
 */
router.get('/files/:id/preview', getPreviewData);

export default router;
