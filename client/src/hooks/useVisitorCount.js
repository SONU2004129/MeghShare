import { useState, useEffect, useRef } from 'react';
import { getVisits, recordVisit } from '../utils/api';

const SESSION_TOKEN_KEY = 'meghshare_visit_token';
const SESSION_RECORDED_KEY = 'meghshare_visit_recorded';

/**
 * Generate a cryptographically secure random session token.
 * Falls back to Math.random() if crypto.randomUUID is not supported.
 */
function generateSessionToken() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return (
    Date.now().toString(36) +
    '-' +
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15)
  );
}

/**
 * Custom hook to fetch and record visitor counts.
 *
 * Enforces:
 * - Session-level idempotency via sessionStorage.
 * - Prevention of duplicate calls under React StrictMode via ref.
 * - Loading and error states with zero fake numbers.
 */
export function useVisitorCount() {
  const [count, setCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const executedRef = useRef(false);

  useEffect(() => {
    // Avoid double execution in React StrictMode
    if (executedRef.current) return;
    executedRef.current = true;

    let isMounted = true;

    async function handleVisit() {
      try {
        let token = null;
        try {
          token = sessionStorage.getItem(SESSION_TOKEN_KEY);
          if (!token) {
            token = generateSessionToken();
            sessionStorage.setItem(SESSION_TOKEN_KEY, token);
          }
        } catch {
          // If sessionStorage is disabled (e.g. strict security mode), generate in-memory token
          token = generateSessionToken();
        }

        let alreadyRecorded = false;
        try {
          alreadyRecorded = sessionStorage.getItem(SESSION_RECORDED_KEY) === '1';
        } catch {
          alreadyRecorded = false;
        }

        let res;
        if (!alreadyRecorded) {
          // Record new visit
          res = await recordVisit(token);
          try {
            sessionStorage.setItem(SESSION_RECORDED_KEY, '1');
          } catch {
            // Ignore storage write failures
          }
        } else {
          // Just fetch the latest count without incrementing
          res = await getVisits();
        }

        if (isMounted && res?.data?.success && typeof res.data.count === 'number') {
          setCount(res.data.count);
          setError(false);
        }
      } catch (err) {
        if (isMounted) {
          console.warn('Visitor counter unavailable:', err?.message || err);
          setError(true);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    handleVisit();

    return () => {
      isMounted = false;
    };
  }, []);

  return { count, loading, error };
}
