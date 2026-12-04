# LedgerFlow development progress

- Existing Stage 1 and Stage 2 code: implemented, not yet end-to-end verified. Neon development has the seven initial tables. Production main contains only the PRD.
- Build failure identified: Better Auth 1.7.29 requires Drizzle 0.45.2 or newer; previous package used 0.44. Updated compatible versions and explicit Next.js framework. Lockfile and full build remain to be verified.
- Stage 3: initial financial schema and exact arithmetic tests introduced; application workflows, PDF, transaction and concurrency verification pending.
- Stages 4–5: pending. No production launch or pricing decisions.
- Blocked: verified Brevo sender and domain, encrypted environment configuration, private R2 credentials, subscription limits/Stripe configuration, production database separation and repository privacy. Repository currently public; no credentials should be committed.
