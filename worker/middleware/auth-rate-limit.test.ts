import { describe, expect, it } from 'vitest';
import { Hono } from 'hono';
import { createAuthRateLimiter } from './auth-rate-limit';

function createTestApp(shouldFail: (email: string) => boolean) {
  const app = new Hono();
  app.use('/api/auth/sign-in/*', createAuthRateLimiter({ maxAttempts: 5, windowMs: 15 * 60 * 1000 }));
  app.post('/api/auth/sign-in/email', async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as { email?: string };
    if (shouldFail(body.email ?? '')) {
      return c.json({ error: 'INVALID_CREDENTIALS' }, 401);
    }
    return c.json({ ok: true }, 200);
  });
  return app;
}

describe('createAuthRateLimiter', () => {
  it('allows different emails on the same shared IP without cross-blocking', async () => {
    const app = createTestApp((email) => email === 'user1@bumn.go.id');

    for (let i = 0; i < 5; i++) {
      const res = await app.request('/api/auth/sign-in/email', {
        method: 'POST',
        headers: { 'cf-connecting-ip': '203.0.113.10', 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'user1@bumn.go.id' }),
      });
      expect(res.status).toBe(401);
    }

    // user1 is now blocked
    const blocked = await app.request('/api/auth/sign-in/email', {
      method: 'POST',
      headers: { 'cf-connecting-ip': '203.0.113.10', 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'user1@bumn.go.id' }),
    });
    expect(blocked.status).toBe(429);

    // user2 on the exact same WiFi IP is not blocked
    const user2 = await app.request('/api/auth/sign-in/email', {
      method: 'POST',
      headers: { 'cf-connecting-ip': '203.0.113.10', 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'user2@bumn.go.id' }),
    });
    expect(user2.status).toBe(200);
  });

  it('does not count successful logins and clears prior failures on success', async () => {
    let fail = true;
    const app = createTestApp(() => fail);

    for (let i = 0; i < 4; i++) {
      const res = await app.request('/api/auth/sign-in/email', {
        method: 'POST',
        headers: { 'cf-connecting-ip': '203.0.113.11', 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'admin@bumn.go.id' }),
      });
      expect(res.status).toBe(401);
    }

    // Successful login clears prior failures
    fail = false;
    const okRes = await app.request('/api/auth/sign-in/email', {
      method: 'POST',
      headers: { 'cf-connecting-ip': '203.0.113.11', 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'admin@bumn.go.id' }),
    });
    expect(okRes.status).toBe(200);

    // Subsequent failures start fresh from 0
    fail = true;
    const nextFail = await app.request('/api/auth/sign-in/email', {
      method: 'POST',
      headers: { 'cf-connecting-ip': '203.0.113.11', 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'admin@bumn.go.id' }),
    });
    expect(nextFail.status).toBe(401);
  });
});
