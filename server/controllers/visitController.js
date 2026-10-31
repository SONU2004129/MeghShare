import Counter from '../models/Counter.js';
import VisitToken from '../models/VisitToken.js';

// Safe token regex: alphanumeric, hyphen, underscore between 10 and 64 characters
const TOKEN_REGEX = /^[A-Za-z0-9_-]{10,64}$/;

/**
 * GET /api/visits
 *
 * Read-only endpoint to retrieve the current public lifetime visit count.
 * Never increments the counter.
 */
export async function getVisits(req, res, next) {
  try {
    const count = await Counter.getValue('total_visits');
    return res.status(200).json({
      success: true,
      count,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/visits
 *
 * Atomically records a single visit.
 *
 * Idempotency & Abuse Protection Policy:
 * 1. The client supplies an opaque session-scoped random token.
 * 2. The server attempts to store the token in the VisitToken collection.
 * 3. If the token already exists (e.g., StrictMode re-render, client navigation,
 *    or network retry within the token TTL window), MongoDB throws an E11000
 *    duplicate key exception. The server treats this as an idempotent no-op and
 *    returns the current total count without incrementing.
 * 4. If the token is fresh, the Counter document is atomically incremented by 1.
 * 5. Arbitrary client-specified counts are strictly rejected.
 */
export async function recordVisit(req, res, next) {
  try {
    const { token } = req.body || {};

    if (!token || typeof token !== 'string' || !TOKEN_REGEX.test(token.trim())) {
      return res.status(400).json({
        success: false,
        error: 'A valid session token is required to record a visit.',
      });
    }

    const cleanToken = token.trim();

    let tokenCreated = false;
    try {
      // 1. Attempt to register the token.
      await VisitToken.create({ token: cleanToken });
      tokenCreated = true;

      // 2. Fresh visit: atomically increment total visits.
      const newCount = await Counter.increment('total_visits', 1);

      return res.status(200).json({
        success: true,
        count: newCount,
        incremented: true,
      });
    } catch (tokenErr) {
      // MongoDB E11000 duplicate key error means this token was already processed
      if (tokenErr.code === 11000) {
        const currentCount = await Counter.getValue('total_visits');
        return res.status(200).json({
          success: true,
          count: currentCount,
          incremented: false,
        });
      }

      // If token insertion succeeded but counter increment failed, rollback the token
      // so subsequent retries are not falsely blocked by duplicate key errors!
      if (tokenCreated) {
        await VisitToken.deleteOne({ token: cleanToken }).catch((delErr) => {
          console.error('Failed to rollback visit token:', delErr.message);
        });
      }

      // Re-throw any unexpected error to the outer catch
      throw tokenErr;
    }
  } catch (err) {
    next(err);
  }
}
