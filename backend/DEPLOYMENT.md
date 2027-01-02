# ADL Medical Tourism — Worker deployment notes

The Worker source and staff-console shell are prepared, but no Cloudflare account, D1 database, Access application, Worker deployment, or live staff accounts have been configured. This repository is not yet a live patient-service system.

## Required setup (deferred until owner creates the account)

1. Create a private D1 database named `adl-medical-tourism` and put its ID in `wrangler.toml`.
2. Apply `schema.sql`, then apply `production-schema-v1.sql` exactly once.
3. Configure a Cloudflare Access application for the Worker hostname. Restrict it to individually named staff identities and enable MFA.
4. Set `CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD`, and `ALLOWED_ORIGIN` to exact values.
5. Set `RATE_LIMIT_SALT` as a Worker secret. Never commit it.
6. Create the initial OWNER row and other staff rows in D1 using the template in `STAFF-BOOTSTRAP.sql`. Do not use shared identities.
7. Deploy the Worker and verify the tests below before enabling any intake.
8. Open `/staff/` on the public site, enter the Worker HTTPS origin, and authenticate through Access.

## Local checks

From the `backend` folder, run:

```sh
npm test
```

The deployment workflow also checks JavaScript syntax and runs the smoke tests.

## Acceptance checklist

- Health endpoint returns OK.
- Unauthenticated admin calls return 401.
- Non-allowlisted origins cannot call intake or admin routes.
- Access JWT signature, issuer, audience, expiry and staff active status are verified.
- OWNER/OPERATIONS can manage enquiries and create tasks.
- QUALITY can read enquiries but cannot update them.
- FINANCE/PARTNERS/TECH can access task list only; a staff member may update only tasks assigned to their verified email unless OWNER/OPERATIONS.
- Requests with invalid JSON, invalid dates, oversized public bodies or invalid statuses are rejected.
- Audit rows are written for successful administrative list/create/update operations.
- D1 backup and restore are tested before any real personal data is considered.

## Data boundary

Only minimal administrative contact enquiries are supported. Do not collect or store medical histories, diagnoses, treatment details, passport copies, medical reports, identity documents, payment-card data, or clinical records. Do not use this service with real patient data until Tunisian legal/privacy review and independent security testing are complete.
