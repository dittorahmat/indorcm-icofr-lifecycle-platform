# Multi-Instance Deployment

- Setiap instance (`wrangler.<instance>.jsonc`) wajib terisolasi penuh (DB, R2 bucket, secret).
- Semua instance wajib terdaftar di `scripts/__tests__/deployment-config.test.ts` dan `.env.example` (verifikasi via `npm run check:env-drift`).
- Auto-deploy Workers Builds bersifat Dashboard-Only.
- Scaffold instance baru via:
  ```powershell
  pwsh -File scripts/new-wrangler-env.ps1 -EnvName <name>
  ```
