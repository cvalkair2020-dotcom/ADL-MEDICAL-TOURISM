# Security review — ADL Medical Tourism

## Current controls in source

- Cloudflare Access JWT signature verification using the RS256 key published by the configured Access team.
- Issuer, audience, expiry, not-before and active staff account checks.
- Server-side role checks for each administrative endpoint.
- Exact origin allowlist for public intake and browser admin calls.
- Public intake requires consent, validates fields, uses a honeypot and applies a per-IP hourly limit using a salted hash.
- Public intake body is capped; errors do not return stack traces.
- Administrative list/create/update operations write audit events.
- Enquiries expire after 30 days through a scheduled Worker cleanup.
- No medical record, passport, upload or clinical-data endpoints exist.

## Important residual risks and launch blockers

1. Cloudflare account, D1, Access, Worker hostname and secrets are not configured or deployed.
2. JWT and authorization behavior has only smoke-test coverage; it has not undergone independent security testing.
3. The staff console shell is publicly downloadable static code. It contains no secrets; all protected data must remain behind the Worker and Access.
4. Audit events are not yet protected by a tested immutable retention/export process.
5. Backups, restore tests, incident response exercises and monitoring are not configured.
6. The initial staff bootstrap SQL is a template only. Real identities must be added after Access is configured.
7. Legal basis, privacy notice, consent language, cross-border transfer, retention and processor arrangements require Tunisian legal/privacy review.
8. No partner licensing evidence has been reviewed; do not display any provider as verified without authoritative evidence.

## Go-live decision

**NO-GO.** Do not accept real patient information or announce a live service until deployment, role-based acceptance tests, independent security review, backup/restore, legal review and owner approval are complete. Use synthetic test data only.
