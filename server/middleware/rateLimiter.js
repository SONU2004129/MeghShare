import rateLimit from 'express-rate-limit';

/**
 * Upload endpoint rate limiter.
 * Restricts each IP to 10 uploads per minute to prevent abuse.
 */
export const uploadLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many upload requests. Please wait a minute before uploading again.',
  },
});

/**
 * General API rate limiter.
 * Restricts each IP to 100 requests per minute across all API endpoints.
 */
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests. Please slow down and try again shortly.',
  },
});
