# 0014. Auth Rate Limiter Keyed by IP + Email (Failed Attempts Only)

Date: 2026-12-14
Status: Accepted

## Context
The `/api/auth/sign-in/*` rate limiter in `worker/app.ts` previously keyed attempts solely by `cf-connecting-ip` and incremented the counter on every request (including successful logins). In shared WiFi or corporate NAT environments where multiple users share a single public IP, 5 combined logins within 15 minutes triggered `429 TOO_MANY_ATTEMPTS` for everyone on that network.

## Decision
Key the sign-in rate limiter by `${ip}:${email}` (lowercased, trimmed email from the cloned JSON body, falling back to `unknown`) and only increment the counter when the downstream auth response returns `status >= 400`. Successful logins (`status < 400`) clear any existing failure record for that key.

## Consequences
- **Positive:** Users sharing a corporate/WiFi NAT IP no longer exhaust each other's login quota, and normal successful logins do not count toward the brute-force limit.
- **Negative / Trade-off:** An attacker rotating across many distinct email addresses from one IP is not blocked by this per-`(ip, email)` counter alone; if credential stuffing across many accounts becomes a concern, a higher-threshold IP-wide cap or Cloudflare WAF rule should be layered on top.
