# BikeVault: run with backend (Node.js + Express + MySQL 8)

> This section replaces the older static/localStorage notes below.

## Local run
1. Install Node.js 18+ and MySQL 8.
2. In MySQL: `CREATE DATABASE bikevault; CREATE USER 'bikevault'@'localhost' IDENTIFIED BY 'yourpass'; GRANT ALL ON bikevault.* TO 'bikevault'@'localhost';`
3. Copy `.env.example` to `.env`; set `DATABASE_URL` and `JWT_SECRET`.
4. `npm install`
5. `npm run create-user -- admin ADM-1 admin@bikevault.local "Admin" yourpassword`
6. `npm run create-user -- attendant GATE-1 gate@bikevault.local "Gate" yourpassword`
7. `npm start`, then open http://localhost:8080

Tables and 150 slots are created automatically. Riders sign up from the website.

## Deploy (Railway)
1. Push this folder to GitHub.
2. Railway: New Project, deploy from the repo, then add a MySQL database.
3. App variables: `DATABASE_URL=${{MySQL.MYSQL_URL}}`, `JWT_SECRET`, `NODE_ENV=production`, `TZ=Asia/Dhaka`.
4. Generate a public domain in the app's networking settings.
5. Run the create-user commands on your PC with `DATABASE_URL` set to Railway's public MySQL URL.

## Not included yet
JavaFX desktop app. Admin report charts for daily entries and peak hours still use sample data.

---

# BikeVault — University Campus Bike & Motorcycle Garage Management System

**Final Release (Stages 1–8 Complete & QA Verified)**  
Daffodil International University — Team Shadow Blitz

BikeVault is a static HTML/CSS/JavaScript frontend prototype for managing university campus bicycle and motorcycle parking, digital QR passes, live 150-slot garage capacity, gate attendant entry/exit verification, incident & overstay monitoring, and analytics/reporting.

---

## Complete Project Structure

```text
BikeVault/
├── .gitignore                        # Excludes .env, private keys, node_modules, OS & editor files
├── .env.example                      # Safe backend environment variable template (no real secrets)
├── index.html                        # Login portal with localhost-only demo launcher & quick Rider sign-up
├── README.md                         # Project documentation, setup, demo personas & security notes
├── pages/
│   ├── register.html                 # New user registration portal (role selection & client validation)
│   ├── admin-dashboard.html          # Garage Admin KPIs, Chart.js analytics, approval queue & alert feed
│   ├── student-dashboard.html        # Student / Faculty Rider digital QR pass, parking status & zone capacity
│   ├── attendant-dashboard.html      # Gate Attendant console: camera QR scanner, image upload, manual lookup, check-in/out
│   ├── garage-zones.html             # Live 150-slot Interactive Garage Map (Zone A: 50, Zone B: 70, Zone C: 30)
│   ├── vehicles.html                 # Vehicle Registry, Registration modal with photo upload, Admin approval & QR pass download/print
│   ├── parking-logs.html             # Check-In / Check-Out session history, search & live Overstay monitor
│   ├── incidents.html                # Overstay monitoring, Lost QR pass & Unauthorized vehicle incident workflows
│   ├── reports.html                  # Interactive Analytics Dashboard, date filters, printable audit view, PDF & CSV exports
│   └── users.html                    # User & Role-Based Access Management (Admin, Rider, Gate Attendant)
└── assets/
    ├── css/
    │   ├── tokens.css                # Clean White, Light Gray, and Deep Navy design tokens
    │   ├── base.css                  # Typography, resets & utility classes
    │   ├── layout.css                # App shell, collapsible sidebar, top navbar, notifications drawer, responsive layout
    │   ├── components.css            # Cards, buttons, badges, tables, modals, QR pass card & toast notifications
    │   └── pages.css                 # Page-specific layouts (auth split view, 150-slot grid, gate console)
    └── js/
        ├── data.js                   # Seed dataset (3 garage zones, initial vehicles, logs, incidents, users, alerts)
        ├── auth.js                   # Role-based localStorage authentication, RBAC guards & demo test accounts
        ├── state.js                  # Shared localStorage state engine (vehicles, 150 slots, sessions, incidents, notifications)
        ├── qr.js                     # Pass QR helper wrapping QRCode.js with SVG fallback
        ├── components.js             # Modals, toasts, badges, notification items & HTML escaping utilities
        ├── layout.js                 # Role-filtered sidebar, top navbar, live notification panel & logout wiring
        └── pages/
            ├── login.js              # Login & demo account quick-fill controller
            ├── register.js           # Account registration controller
            ├── admin-dashboard.js    # Admin KPI calculations, Chart.js charts & quick approval queue
            ├── student-dashboard.js  # Rider digital QR pass card, print/download & parking status
            ├── attendant-dashboard.js# Camera QR scanner (jsQR), image decoder, pass validation, auto slot assignment & check-in/out
            ├── garage-zones.js       # 150-slot interactive grid, zone/vehicle/status filters & slot detail modal
            ├── vehicles.js           # Vehicle table, photo compression/preview, duplicate identifier guard, approval/rejection & QR passes
            ├── parking-logs.js       # Session filtering, active/overstay tabs & overstay monitoring
            ├── incidents.js          # Overstay reporting, Lost QR pass reporting, Unauthorized vehicle incidents & resolution
            ├── reports.js            # Date-filtered analytics, Chart.js charts, CSV export & jsPDF report export
            └── users.js              # Role tabs, search, user provisioning & localStorage persistence
```

---

## Installation Instructions

BikeVault requires **no build step, Node package install, or backend database**. All HTML, CSS, and application scripts run natively in the browser, using `localStorage` for prototype persistence.

1. Clone or download the `BikeVault/` project folder to your computer.
2. Ensure internet access on first load if using the CDN-hosted libraries (`Chart.js 4.4.6`, `QRCode.js 1.0.0`, `jsQR 1.4.0`, `jsPDF 2.5.2`, and Google Fonts `Inter` / `JetBrains Mono`).
   - Built-in fallbacks exist for offline/restricted environments (deterministic SVG QR fallback, native canvas/table fallbacks), though serving over `http://localhost` / `http://127.0.0.1` is recommended.

---

## How to Run Locally

Serve the `BikeVault/` root directory using any local static HTTP server (avoid opening `file://` directly for best camera, `localStorage`, and print behavior):

- **VS Code Live Server**: Open the `BikeVault/` folder in VS Code and click **Go Live** on `index.html`.
- **Python 3**:
  ```bash
  cd BikeVault
  python -m http.server 8080
  ```
  Open `http://localhost:8080/` in your browser.
- **Node (`serve`)**:
  ```bash
  npx serve BikeVault -l 8080
  ```
- **Windows PowerShell (.NET `HttpListener`)**: Serve the root directory on `http://127.0.0.1:8080/` and open `index.html`.

---

## Demo Personas & Authentication (Prototype Only)

> **Security Note**: BikeVault contains **no hardcoded passwords** in source code. On local preview hosts (`localhost` / `127.0.0.1`), one-click Demo Test Account buttons are enabled on `index.html` to inspect the three roles below using synthetic demo personas. On public/non-local hosts, demo buttons are disabled and users register Rider accounts via `pages/register.html` (stored locally with salted Web Crypto SHA-256 digests). Before production deployment, authentication and RBAC must be moved to a backend API (see `.env.example`).

| Role | Demo Persona | Synthetic ID | Email | Access Method |
| :--- | :--- | :--- | :--- | :--- |
| **Garage Administrator** | Alex Rahman | `ADM-DEMO-01` | `admin.demo@bikevault.example` | Localhost Demo Button |
| **Student / Faculty Rider** | Rafiul Karim | `STU-DEMO-01` | `rider.demo@bikevault.example` | Localhost Demo Button or Self-Sign-Up |
| **Gate Attendant** | Tariq Hasan | `GATE-DEMO-01` | `gate1.demo@bikevault.example` | Localhost Demo Button |

---

## Implemented Features

1. **Authentication & Role-Based Access Control (Stage 3)**
   - Login (`index.html`), self-registration (`pages/register.html`), and logout across all pages.
   - Strict role-based dashboard redirection, role-scoped sidebar navigation, and page-level access guards (`Garage Administrator`, `Student / Faculty Rider`, `Gate Attendant`).
2. **Vehicle Registration & Digital QR Parking Pass (Stage 4)**
   - Bicycle (Frame/Serial Number) and Motorcycle (License Plate) registration with student/faculty info and vehicle photo upload + preview.
   - Duplicate active/pending plate or serial prevention.
   - Admin approval/rejection workflow with optional rejection reasons.
   - Unique QR pass generation (`BV-2026-XXXX`) using `QRCode.js`, with PNG download and printable pass view.
3. **Live Garage Slot Management (Stage 5)**
   - Interactive 150-slot map across **Zone A: Bicycle Parking (50 slots)**, **Zone B: Motorcycle Parking (70 slots)**, and **Zone C: Faculty & Staff Parking (30 slots)**.
   - Color-coded slot statuses (`Available`, `Occupied`, `Reserved`, `Maintenance`), zone/vehicle/status filters, slot search, and click-to-inspect session details.
   - Dynamic occupancy counts synchronized with Gate Attendant check-ins/check-outs and Admin KPIs.
4. **Gate Attendant Check-In / Check-Out Console (Stage 6)**
   - QR scanning via device camera (`jsQR`), QR image file upload decoder, and Manual Pass ID lookup.
   - Displays rider details, vehicle photo/details, and pass validity.
   - Automatic available slot assignment by zone, vehicle check-in, active parking session table, vehicle check-out with automatic slot release, and duplicate active check-in prevention.
5. **Analytics, Alerts, Incidents & Reports (Stage 7)**
   - Admin and Reports dashboards with live KPIs computed from shared `localStorage` data: daily & monthly statistics, peak-hour analysis, Bicycle vs. Motorcycle usage, and zone utilization.
   - Date filters (`All Time`, `Today`, `Last 7 Days`, `Last 30 Days`, `Custom Range`).
   - Incident management: Overstay monitoring, Lost QR pass reporting, and Unauthorized vehicle incident logging + resolution.
   - Notification drawer synced across actions, plus **PDF** (`jsPDF` + print fallback) and **CSV** report exports.
6. **Responsive UI & Persistence (Stages 1–8)**
   - Responsive desktop collapsible sidebar and mobile drawer (`390px+` mobile friendly).
   - Shared state persisted across reloads via `localStorage`.

---

## Known Limitations

- **Frontend-Only Persistence**: All users, vehicles, slots, parking logs, incidents, and notifications are stored locally in browser `localStorage`; clearing browser data resets the demo state, and changes do not sync across separate browsers or devices.
- **Prototype Frontend Authentication**: Login, session state, and RBAC currently execute client-side without a backend server, database, or signed server-side tokens (`HttpOnly` cookies / JWT). Self-registered Rider passwords are hashed via salted SHA-256 in browser `localStorage`, and demo quick-login is restricted to `localhost` / `127.0.0.1`. Do not deploy publicly as-is without implementing backend authentication and authorization.
- **Browser Hardware & Secure Context**: Live camera QR scanning requires browser camera permissions and a secure context (`localhost`, `127.0.0.1`, or `https://`); QR image upload and manual Pass ID entry serve as immediate alternatives.
- **Local Photo Storage Quota**: Uploaded vehicle photos are resized and encoded as JPEG data URLs in `localStorage`, which is bounded by standard browser `~5 MB` origin storage quotas.
- **External CDNs**: Fonts and chart/QR/PDF libraries (`Chart.js`, `QRCode.js`, `jsQR`, `jsPDF`) load via CDN on first fetch unless cached by the browser.
