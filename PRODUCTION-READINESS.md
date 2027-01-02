# ADL MEDICAL TOURISM — Production Readiness Gate

**Current stage:** pre-deployment engineering  
**Last reviewed:** 2027-01-02  
**Backend:** Worker API source and staff console shell prepared; deployment pending  
**Real patient data:** prohibited at this stage  
**External outreach:** paused until explicit owner approval  
**Supabase:** excluded by project decision

## Executive decision

Do not launch this repository as a live patient intake or case-management service yet. The current HTML pages are static demonstrations. Browser-only status changes are temporary and are not shared, durable records. The repository now contains a Worker API with Cloudflare Access JWT verification, D1 staff-role checks, enquiry/task endpoints, and audit writes. These are source-code capabilities only: no Worker or D1 database has been deployed, no Access application has been configured, and the new local smoke tests have passed in the latest GitHub Actions build, but no end-to-end or security acceptance tests against a deployed Worker have passed. A static staff console shell is now present at `/staff/`; it remains unusable until the Worker URL and Cloudflare Access are configured. GitHub Actions now checks Worker/staff JavaScript syntax and runs seven API smoke tests. Secure document storage, notifications, and verified backup/restore remain unimplemented.

A public static website can present company information, but it cannot safely operate a private patient-management system by itself.

## Highest-priority work (in order)

### P0 — Protect people and company data
- Use synthetic data only in this public repository.
- Never commit patient names, contact details, passports, medical reports, appointment details, invoices, credentials, API keys, or private partner documents.
- Do not upload patient documents to GitHub, browser local storage, demo forms, or public file hosting.
- Keep internal admin demonstrations clearly labelled as demonstrations. They are not access-controlled and must never contain real records.
- Before real intake, obtain a legal review of Tunisian personal-data, health-data, cross-border transfer, retention, and consent requirements.

### P1 — Choose a real backend without Supabase
The backend must provide:
- Server-side authentication with MFA for staff.
- Role-based authorization enforced on every server request (not only by hiding buttons).
- A private relational database with encryption in transit and at rest.
- Private document storage with short-lived authorized access links.
- Append-only audit events for viewing, creating, editing, exporting, and deleting sensitive records.
- Backups and a tested restore procedure.
- Data retention, correction, export, and deletion workflows.
- Separate environments for development, testing, and production.

**Hosting constraint:** GitHub Pages is static hosting and is not a backend. Do not store secrets in frontend JavaScript. Do not connect a production database directly from public browser code. Select a backend provider only after verifying current free-tier limits, data location, security controls, and legal suitability. A free tier is not automatically suitable for health-related personal data.

### P2 — Build the smallest safe operational workflow
Start with only:
1. Staff sign-in and role management.
2. A minimal administrative enquiry record (no medical history or identity documents initially).
3. Internal review and approval workflow.
4. Task ownership and due dates.
5. Financial estimates limited to ADL administrative services; clinical charges remain with the licensed provider.
6. Audit log and operational export.

Do not build complex partner integrations, automated outreach, patient document upload, or medical-data handling until the security and legal gates are passed.

### P3 — Verify before any real launch
- Test every role against every protected operation, including direct API requests.
- Test that unauthorized users cannot enumerate records or download files.
- Test backup restoration and incident response.
- Review privacy notices, consent wording, contracts, and provider verification evidence.
- Confirm required company and activity authorizations with qualified Tunisian counsel/authorities.
- Obtain the owner's explicit go-live approval.

## Current prototype inventory

The repository currently contains public informational pages and demo-only operational pages, including:
- index.html — public information site.
- privacy.html — preliminary privacy notice.
- admin-demo.html — demo navigation and dashboard.
- request-flow-demo.html — non-submitting intake simulation.
- patient-workflow-demo.html, operations-demo.html, calendar-demo.html — local-only workflow simulations.
- finance-demo.html, partners-demo.html, governance-demo.html — demo-only administrative modules.
- DATA-MODEL.md — preliminary data model.

The demo pages are not a production application. Changes made in them are not persisted to a server and are not protected by real staff accounts.

## Non-negotiable operating boundaries

- No contact with clinics, doctors, travel agencies, hotels, transport providers, or other external parties until the owner explicitly authorizes it.
- No spending, subscriptions, contracts, publication announcements, or live launch without owner approval.
- No diagnosis, treatment recommendation, prescription, or guarantee of clinical outcome by ADL.
- Do not collect real health data or passport copies in the prototype.
- Do not claim a provider is licensed or verified based on demo values.

## Latest engineering additions (2027-01-02)\n\n- Worker now pins Cloudflare Access JWT verification to RS256, validates token time claims, and bounds/validates public JSON intake requests.\n- Credentialed CORS is enabled for the configured public origin so the staff browser console can call the Access-protected API.\n- Added `/staff/` staff console shell for profile, enquiry status, and task workflows. The console contains no secrets; all access checks remain server-side.\n- GitHub Pages workflow now runs JavaScript syntax checks before deployment. A successful workflow run is still required to confirm the published version.\n\n## Immediate next engineering milestone

Before adding more screens, produce a tested backend decision and a threat model. Then implement authentication and server-side authorization in a separate private environment. Keep this public repository limited to public content and synthetic demonstration data.