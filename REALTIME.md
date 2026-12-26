# CardioAI realtime deployment

## Database

For an empty PostgreSQL database, apply `supabase/baseline.sql`, then `supabase/site-records.sql`, then run `supabase/realtime.sql` and `supabase/ecg-recommendation.sql` once with the server's migration role. Supabase already has the migration. The SQL assumes Supabase roles `anon` and `authenticated` exist. Prisma's schema alone does not describe the private tables, review checks, foreign keys or normalized appointment index. Avoid overwriting them with a schema push. Generate Prisma Client before building.

Supabase contains two inactive historical grants referencing removed accounts. The three permission foreign keys enforce new writes. Validation of old rows remains pending a retention decision. Check for orphans using counts only before running VALIDATE CONSTRAINT for those keys.

## Runtime

- Use a server-only database connection and keep Supabase public API roles restricted. Set JWT_SECRET, ML_API_URL and matching server-only ML_API_KEY values.
- Configure ALLOWED_ORIGINS in FastAPI with exact web origins. Set NEXT_PUBLIC_ECG_WS_URL to the externally reachable secure WebSocket URL ending in /ws/ecg before building. Forward WebSocket upgrade requests. Browser tickets renew each minute through authenticated HTTP. A previously issued ticket can remain usable until expiration.
- Disable response buffering and caching for /api/realtime/events. The client reconnects using Last-Event-ID. Database polling runs every two seconds per clinical connection. Load-test the connection pool and stream timeout settings for the expected concurrent user count.
- Enable TRUST_PROXY only behind an ingress that replaces the incoming X-Forwarded-For header with the verified client address. Otherwise anonymous IP-based rate limits share one fallback bucket.
- Set APP_URL to the canonical HTTPS origin, RESEND_API_KEY to a server-only secret and EMAIL_FROM to a verified address. Without these settings recovery emails cannot arrive. Clinical alerts contain a generic sign-in request. Email runs after commit and delivery failures do not undo writes. Transient failures retry up to twice with the same delivery key. To retry pending alerts and confirmations, schedule `npm run maintenance` every five minutes in a private job with tsx, database access, email settings and RETRY_NOTIFICATIONS=true. The job retries events aged 2 minutes to 12 hours and removes expired tokens, expired rate windows and completed stream metadata older than 30 days. It preserves audit logs, clinical records, messages and undelivered notifications. Raw password reset links are never persisted for background retries.
- The Holter browser view simulates samples or replays JSON containing arrays of 128 numeric samples. It is a research preview and does not pair with hardware or provide emergency monitoring.

## Verification

Use a disposable loopback PostgreSQL database with the complete schema. Set DATABASE_URL and DIRECT_URL in the shell so .env.local cannot select shared data. Disable email delivery during tests. Run the TypeScript, RBAC, ACID and Python checks in the project root.

For the Chromium suite, build and start Next.js on http://127.0.0.1:3107 with FastAPI on http://127.0.0.1:8107, ALLOWED_ORIGINS=http://127.0.0.1:3107, and NEXT_PUBLIC_ECG_WS_URL=ws://127.0.0.1:8107/ws/ecg. Use the same isolated database for the tests and app. Run `npx playwright test tests/e2e --workers=1`. Rebuild with deployment settings before serving users.
