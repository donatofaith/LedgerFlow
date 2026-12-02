# Foundation release gate
- Install dependencies and commit the generated lockfile.
- Run typecheck and production build.
- Apply the authentication migration to development only; compare schema against the installed Better Auth version.
- Configure DATABASE_URL, BETTER_AUTH_SECRET (at least 32 random characters), and BETTER_AUTH_URL using encrypted deployment environment settings.
- Configure transactional email before enabling verification and password recovery.
- Test registration, duplicate email, invalid credentials, sign-out, expired sessions, unauthenticated workspace redirects, reset token expiry and replay, and cross-account access.
- Verify responsive layouts at 390, 820 and 1440 pixels.
- Keep production deployment blocked until all checks pass.
