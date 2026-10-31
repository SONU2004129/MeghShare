import { Router } from 'express';
import { getVisits, recordVisit } from '../controllers/visitController.js';
import { visitLimiter } from '../middleware/rateLimiter.js';

const router = Router();

/**
 * GET /api/visits
 * Public read-only endpoint returning current total visits.
 */
router.get('/visits', getVisits);

/**
 * POST /api/visits
 * Records a single visit idempotently with rate limiting and token validation.
 */
router.post('/visits', visitLimiter, recordVisit);

export default router;
