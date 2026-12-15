import type { MiddlewareHandler } from 'hono';

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

export interface AuthRateLimiterOptions {
  windowMs?: number;
  maxAttempts?: number;
}

/**
 * Creates a Hono middleware that rate-limits failed sign-in attempts per `(ip, email)` pair.
 * Successful responses (`status < 400`) clear the failure counter for that pair.
 */
export function createAuthRateLimiter(options: AuthRateLimiterOptions = {}): MiddlewareHandler {
  const windowMs = options.windowMs ?? 15 * 60 * 1000;
  const maxAttempts = options.maxAttempts ?? 5;
  const authAttempts = new Map<string, RateLimitRecord>();

  return async (c, next) => {
    const ip = c.req.header('cf-connecting-ip') || 'unknown';
    const body = (await c.req.raw.clone().json().catch(() => null)) as { email?: unknown } | null;
    const email = typeof body?.email === 'string' && body.email.trim() ? body.email.trim().toLowerCase() : 'unknown';
    const key = JSON.stringify([ip, email]);
    const now = Date.now();

    const record = authAttempts.get(key);
    if (record && now < record.resetTime && record.count >= maxAttempts) {
      return c.json(
        {
          success: false,
          error: 'TOO_MANY_ATTEMPTS',
          message: 'Terlalu banyak percobaan login. Silakan coba lagi setelah 15 menit.',
        },
        429,
      );
    }

    await next();

    if (c.res.status >= 400) {
      const current = authAttempts.get(key);
      if (current && now < current.resetTime) {
        current.count++;
      } else {
        authAttempts.set(key, { count: 1, resetTime: now + windowMs });
      }
    } else {
      authAttempts.delete(key);
    }
  };
}
