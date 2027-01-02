# ADL Medical Tourism backend — staged deployment

This is the first backend slice: a minimal administrative enquiry API backed by Cloudflare D1.
It deliberately does **not** accept medical history, diagnosis, treatment details, passport images,
medical reports, or file uploads. Do not use real patient data until legal and security review is complete.

## Required Cloudflare setup
1. Create a Cloudflare account and open Workers & Pages.
2. Create a D1 database named `adl-medical-tourism`.
3. Copy its database ID into `wrangler.toml`.
4. Install Wrangler locally: `npm install -g wrangler`, then `wrangler login`.
5. From this folder run: `wrangler d1 execute adl-medical-tourism --remote --file= schema.sql`
   (Use the exact database name/ID configured in wrangler.)
6. Set a long random secret: `wrangler secret put RATE_LIMIT_SALT`.
7. Confirm `ALLOWED_ORIGIN` is the exact production website origin.
8. Deploy: `wrangler deploy`.
9. Verify `GET https://<worker-domain>/api/health` returns `{"ok":true,...}`.

## Current API
- `POST /api/enquiries`: accepts name, email, optional phone, country, language, selected administrative services, short non-medical message, and consent.
- Five requests per IP per hour (hashed IP only); honeypot field; 30-day automatic expiry.
- `GET /api/health`: service health only.

## Not yet enabled
- Staff login, role-based admin endpoints, private document storage, patient file upload,
  email/SMS notifications, partner access, and operational dashboard connection.
- Do not expose D1 credentials or secrets in browser JavaScript.
- Do not put patient data in this public GitHub repository.

## Launch gate
A successful Worker deployment is not a legal/security approval. Before collecting real personal data,
complete the applicable Tunisian privacy/legal review, consent and retention review, access-control
design, backup/restore test, and owner approval. Until then, test with synthetic data only.
