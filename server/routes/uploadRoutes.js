import { Router } from 'express';
import multer from 'multer';
import { fileValidator } from '../middleware/fileValidator.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';
import { uploadFile } from '../controllers/uploadController.js';
import { MAX_FILE_SIZE } from '../utils/allowedTypes.js';

const router = Router();

// Configure multer to hold the file in memory (required for hashing and Blob upload)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE, // 25 MB
  },
});

/**
 * POST /api/upload
 *
 * Pipeline: rate-limit → multer parse → validate → controller
 */
router.post('/upload', uploadLimiter, upload.single('file'), fileValidator, uploadFile);

export default router;
