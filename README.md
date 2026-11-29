# Zerubbabel  Build — Construction & Engineering Web Application

A React + TypeScript + Cloudflare Workers web application built with an editorial architectural design, strictly 5 primary navigation items, and hardened Cloudflare edge security.

## Architecture & Security

- **Frontend**: React 19 + TypeScript + Vite (`src/`), with self-hosted `@fontsource/plus-jakarta-sans` and `@fontsource/cormorant-garamond` fonts and bundled static imagery (zero external font/script CDNs).
- **Cloudflare Worker Gateway (`worker/index.ts` & `worker/security.ts`)**:
  - **Strict CSP**: `default-src 'self'`, `script-src 'self'`, `style-src 'self'`, `font-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'` (no `unsafe-inline` or `unsafe-eval`).
  - **HTTP Hardening**: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, and `Strict-Transport-Security` over HTTPS.
  - **API & Form Defense (`POST /api/quote`)**:
    - Same-origin & `Sec-Fetch-Site` verification
    - Double-submit `HttpOnly; SameSite=Strict` CSRF cookie + `X-CSRF-Token` constant-time verification
    - 16 KB bounded JSON payload reader & strict Zod v4 schema validation
    - Honeypot & minimum interaction timing check + per-IP edge rate limiting (`429`)
    - Optional Cloudflare Turnstile `siteverify` support via `TURNSTILE_SECRET` & `TURNSTILE_SITE_KEY`

## Commands

```bash
npm run dev       # Local Vite + Cloudflare Worker runtime
npm test          # Run security & Worker unit tests (Vitest)
npm run build     # Type-check and build Worker + static assets
npm run preview   # Preview production Worker bundle locally
```

## Deploy to Cloudflare Workers

1. Authenticate Wrangler with your Cloudflare account (`kumarpop2001.workers.dev`):
   ```bash
   npx wrangler login
   ```
2. Build and deploy:
   ```bash
   npm run deploy
   ```
3. *(Optional)* Enable Cloudflare Turnstile bot protection on `POST /api/quote`:
   ```bash
   npx wrangler secret put TURNSTILE_SECRET
   ```
   And set `"TURNSTILE_SITE_KEY"` inside `wrangler.jsonc`.
