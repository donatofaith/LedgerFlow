# PRD v1.1 — Technical architecture amendment

This amendment supersedes the technology selection in section 11 and the database/stack decision in section 17 of the client PRD v1.0. All functional requirements, exclusions, acceptance criteria and unresolved commercial decisions remain unchanged.

- Database: Neon PostgreSQL (selected).
- Proposed implementation: Next.js, TypeScript, Tailwind CSS, Drizzle ORM, Better Auth, private Cloudflare R2 storage, React PDF, Flutterwave for NGN and USD SaaS subscriptions; approved crypto gateway for USDT, GitHub and Vercel.
- Design: green #087F6B and blue #2061C8.
- Single account owner, multiple isolated businesses. Server-side authorization on every business operation; database constraints and least-privilege roles.
- Fixed-precision monetary calculations, transaction-safe numbering and payments, immutable issued-document snapshots and audit history.
- Development and production databases must be isolated. Secrets remain server-side and outside Git.
- No automatic statutory payroll, invoice payment collection or currency conversion in V1.

## Stage 1 acceptance
Registration, login, logout, password reset, secure sessions, protected routes, migrations, environment validation, and cross-account access tests must pass before production use.

Hosting region, billing limits, document retention, correction policies and final product identity remain open. This amendment is a development decision, not evidence of client approval of every proposed technology.

## Subscription pricing decision — 5 December 2026
Monthly USD: Free $0; Professional $5; Business $15; Enterprise custom. Flutterwave replaces Stripe for NGN and USD subscription payments; automatic renewal only where eligible. USDT via an approved crypto gateway, manual renewal initially. Equivalent entitlements regardless of payment currency. NGN and USDT price amounts, gateway selection for crypto, usage limits, annual prices and renewal policies remain unconfirmed. Paid checkout remains disabled pending configuration and verification.
