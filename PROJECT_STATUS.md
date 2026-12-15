# BikeVault — Project Status & Production Readiness

**Last Updated**: 2026-12-08  
**Repository State**: Static Frontend Prototype Hardened & Deployment-Configured (Local Git initialized; remote push and live hosting require user account auth)

---

## 1. Project Architecture

- **Frontend**: Static HTML5, CSS3 design system (`tokens.css`, `base.css`, `layout.css`, `components.css`, `pages.css`), and Vanilla ES6+ JavaScript (`assets/js/`). No build step or Node bundler is required for the static frontend.
- **Client State**: Browser `localStorage` & `sessionStorage` (`assets/js/state.js`, `assets/js/auth.js`) for frontend prototype persistence of synthetic users, vehicles, 150 garage slots, parking logs, incidents, and notifications.
- **External Libraries (CDN)**:
  - `Chart.js 4.4.6` (`admin-dashboard.html`, `reports.html`)
  - `QRCode.js 1.0.0` (`student-dashboard.html`, `vehicles.html`)
  - `jsQR 1.4.0` (`attendant-dashboard.html`)
  - `jsPDF 2.5.2` (`reports.html`)
  - Google Fonts (`Inter`, `JetBrains Mono`)
- **Backend / Database**: **None implemented in this repository yet.** All authentication, RBAC, and persistence currently execute client-side in browser storage. A dedicated Node.js REST API + MySQL/PostgreSQL database is required before production use.

---

## 2. Important Directories & Files

- `index.html` — Sign-in portal, quick Rider sign-up, and localhost-only demo launcher.
- `pages/` — Protected application views (`admin-dashboard.html`, `student-dashboard.html`, `attendant-dashboard.html`, `garage-zones.html`, `vehicles.html`, `parking-logs.html`, `incidents.html`, `reports.html`, `users.html`) plus `register.html`.
- `assets/css/` — Design tokens, base styles, responsive shell, reusable components, and page layouts.
- `assets/js/auth.js` — Client-side authentication, salted Web Crypto SHA-256 registration hashing, localhost-only demo personas, and RBAC route guard.
- `assets/js/state.js` — Shared `localStorage` data layer (150 slots across Zones A/B/C, vehicles, sessions, incidents, notifications).
- `assets/js/components.js` — Shared UI helpers including `escapeHtml`, `sanitizeImageDataUrl`, `sanitizeRelativeHref`, and `escapeCsvCell`.
- `assets/js/layout.js` — Shared role-scoped sidebar, topbar, search, live notifications, and logout.
- `assets/js/pages/` — Per-page interactive controllers.
- `.gitignore` — Excludes `.env`, `.env.*` (except `.env.example`), keys/certificates, `node_modules/`, DB files, logs, and OS/IDE files.
- `.env.example` — Safe backend environment variable template with placeholders only.
- `vercel.json` — Vercel static hosting configuration with strict HTTP security headers and CSP.
- `README.md` — Project structure, local run guide, synthetic demo info, features, and limitations.

---

## 3. Completed Work

- Stages 1–8 UI/UX, Authentication Prototype, Vehicle Registration & QR Passes (`QRCode.js`), 150-Slot Interactive Garage Map (Zone A: 50, Zone B: 70, Zone C: 30), Gate Attendant Camera/Upload/Manual QR Check-In & Check-Out, and Analytics/Incidents/CSV/PDF Reports.
- Pre-deployment security audit & frontend hardening.
- Vercel static deployment & security header configuration (`vercel.json`) and Git/environment hygiene (`.gitignore`, `.env.example`).

---

## 4. Security Fixes Applied

- **Eliminated Hardcoded Passwords**: Removed plaintext demo passcodes (`demoCode`) from `auth.js`, `login.js`, `index.html`, and `README.md`.
- **Client-Side Password Hashing**: Added per-user random salt + Web Crypto `SHA-256` hashing for self-registered accounts in `auth.js` (`registerUser` / `login`) and stripped legacy `demoCode` fields from `localStorage`.
- **Prevented Privilege Escalation Vectors**:
  - Locked public `registerUser()` (`register.html` / `register.js` / `auth.js`) strictly to the Rider (`student`) role; removed `Admin` and `Attendant` self-registration options.
  - Removed the one-click role switcher (`[data-switch-role]`) from `layout.js`.
  - Restricted one-click Demo Login (`loginAsDemo`) to `localhost` / `127.0.0.1` only (`isLocalPreviewHost()`).
- **Removed Inline Scripts & Configured Security Headers**: Moved `enforcePageGuard()` execution inside `auth.js` and removed inline `<script>` tags from all `pages/*.html` so `vercel.json` enforces `Content-Security-Policy` without `'unsafe-inline'` scripts, plus `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`.
- **Fixed Stored XSS & Unsafe URLs**: Added HTML escaping (`escapeHtml`) across `layout.js`, `student-dashboard.js`, `garage-zones.js`, and `reports.js`; validated image data URLs with `sanitizeImageDataUrl()` and notification links with `sanitizeRelativeHref()`.
- **Hardened File Uploads**: Enforced strict MIME allowlist (`image/jpeg`, `image/png`, `image/webp`) and `5 MB` max size with fail-closed error handling in `vehicles.js` (`#v-photo`) and `attendant-dashboard.js` (`#gate-qr-upload`).
- **Mitigated CSV Formula Injection**: Added `escapeCsvCell()` in `components.js` for CSV exports in `reports.js` and `incidents.js`.
- **Anonymized Demo PII**: Replaced real-looking student IDs, names, emails, phone numbers, and license plates in `data.js`, `auth.js`, `state.js`, and HTML placeholders with synthetic `*.example` personas.

---

## 5. Deployment Configuration

- **Frontend Host Target**: Vercel Static (`vercel.json` configured at repository root with `cleanUrls: false` and strict HTTP security headers).
- **Backend / Database Target**: Future Node.js API + Managed MySQL/PostgreSQL (environment contract documented in `.env.example`).

---

## 6. Environment Variable Names Only (No Secrets)

- `PORT`
- `NODE_ENV`
- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `REFRESH_TOKEN_SECRET`
- `CORS_ORIGIN`
- `MAX_UPLOAD_BYTES`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`

---

## 7. Pending Manual Actions (Requires User Account / Auth)

1. Configure local Git identity (`git config user.name` / `user.email`) if not set, create a GitHub repository, add `origin`, and push `main`.
2. Sign in to Vercel (`vercel login` or Vercel Dashboard GitHub import) and deploy the frontend repository.
3. Implement and deploy the backend REST API + MySQL/PostgreSQL database with server-side `bcrypt`/Argon2 auth, signed tokens, RBAC middleware, parameterized queries, rate limiting, and real `.env` secrets on your Node hosting provider before opening the app to real users.

---

## 8. Known Issues & Limitations

- **Critical — No Backend / Server-Side RBAC**: Because no backend API or database exists in this codebase yet, authentication and RBAC still execute in client-side JavaScript (`localStorage` can be inspected or modified locally in DevTools). **Do not use in real campus production without a backend.**
- **Critical — Localhost-Only Demo Access**: Public registration (`register.html`) works anywhere, but Admin/Attendant demo buttons are intentionally disabled outside `localhost`/`127.0.0.1` until backend authentication is connected.
- **Client-Side Storage**: Vehicle photos and records remain local to each browser (`~5 MB` origin storage limit).
- **External CDNs Without SRI**: CDN libraries (`Chart.js`, `QRCode.js`, `jsQR`, `jsPDF`) do not yet include pinned Subresource Integrity (`integrity`) hashes.
