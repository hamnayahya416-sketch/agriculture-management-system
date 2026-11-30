# U DEVS (SMC-PRIVATE) LIMITED
### Software Solutions & Digital Services
**Innovate | Develop | Elevate — Building Innovation. Delivering Excellence.**

---

# ASSIGNED TASK — FULL-STACK PROJECT DOCUMENTATION

**Prepared Under:** U Devs (SMC-PRIVATE) LIMITED

| Attribute | Official Details |
|---|---|
| Company Name | U Devs (SMC-PRIVATE) LIMITED |
| CEO / Founder | Usama Aslam |
| Co-Founder | Warda Fatima |
| Co-Lead | Asiya Noreen |
| Company Logo | Optional |

---

## 1. Project Name & Title

**AgriCore — Smart Agriculture Management System**

A full-stack farm management platform that centralises crops, harvests, orders, buyers, tasks, expenses, inventory and reports in one place, with role-based authentication and real-time data synchronisation.

**Repository:** https://github.com/hamnayahya416-sketch/agriculture-management-system
**Live Website:** https://hamnayahya416-sketch.github.io/agriculture-management-system/

---

## 2. Introduction

AgriCore is a modern, full-stack web application designed for farm and agricultural business management. It allows farm owners, managers and administrators to record and track every operational aspect of an agricultural enterprise — from planting and crop health, through harvest quantities and buyer orders, to expenses, inventory levels and analytical reports.

The system is built as a **React (Create React App) single-page application** on the frontend, powered by **Redux Toolkit** for predictable state management, and an **Express + Sequelize** REST API on the backend backed by **PostgreSQL**. Authentication is role-based (Admin / Manager), all data is stored in a real relational database rather than being hardcoded, and changes are broadcast in real time to every connected client using **Socket.IO**.

AgriCore runs in two modes:

- **Full-stack mode** — the frontend connects to the API (`REACT_APP_API_BASE_URL`) and all CRUD operations persist to PostgreSQL with JWT authentication.
- **Demo mode** — with no API URL configured, the app runs entirely in the browser using `localStorage`, which is how the static GitHub Pages deployment operates.

A visible **mode indicator** in the navbar always tells the user which mode is active, so behaviour is never ambiguous.

---

## 3. Problem Statement

Agriculture is one of the most data-heavy industries, yet small and medium farms are still commonly managed with paper registers, spreadsheets, or disjointed tools. This creates several real-world problems:

1. **Fragmented records** — crop details, harvest quantities, buyer orders, expenses and inventory are kept in different notebooks or files, making a complete view of the farm nearly impossible.
2. **No single source of truth** — when several people (owner, manager, field staff) update records independently, versions drift apart and conflicts go unnoticed.
3. **Delayed information** — a change made by one person is not visible to others until they manually re-check, causing duplicate work, wrong shipment dates and missed harvests.
4. **No access control** — anyone with the file can edit or delete anything; there is no way to restrict a user to only their own records.
5. **Lack of analytics** — without consolidated data, owners cannot see KPIs such as total yield, expense breakdowns or low-stock alerts, and therefore cannot make informed decisions.
6. **Poor accessibility** — desktop-only spreadsheets cannot be checked from the field on a phone.

AgriCore directly targets these problems by providing a centralised, multi-user, real-time, permission-aware management system that works from any device with a browser.

---

## 4. Proposed Solution

AgriCore solves the identified problems with the following approach:

| Problem | Solution in AgriCore |
|---|---|
| Fragmented records | One platform with dedicated modules: Crops, Dashboard, Users, plus harvests, orders, buyers, tasks, expenses, inventory and reports. |
| No single source of truth | All data persisted in **PostgreSQL** through a REST API — no hardcoded or per-device-only data in full-stack mode. |
| Delayed information | **Socket.IO** broadcasts (`crops:changed` etc.) refresh every open tab instantly; a `window.storage` event fallback keeps demo-mode tabs in sync too. |
| No access control | **JWT authentication** + role-based authorisation (Admin/Manager) + **per-record ownership**: a server-side `canModifyRow` hook ensures only the record owner or an admin can update/delete a row. |
| Lack of analytics | Dashboard with KPI cards and charts (Recharts) — health scores, harvest quantities, expense breakdowns, inventory status. |
| Poor accessibility | Responsive React SPA with `HashRouter`, deployed statically to GitHub Pages so it is reachable from any device. |

**Architecture at a glance:**

```
React SPA (Redux Toolkit)  ──axios + JWT──▶  Express REST API  ──Sequelize ORM──▶  PostgreSQL
        │                                            │
        └──── socket.io-client ◀── Socket.IO ────────┘   (real-time broadcasts)
```

The solution is deployed as:

- **Frontend:** static build on GitHub Pages (auto-deployed by GitHub Actions on every push to `main`).
- **Backend:** Node.js service (e.g. Render) connected to a hosted PostgreSQL instance (e.g. Neon), configured purely through environment variables (`DATABASE_URL`, `PORT`, `JWT_SECRET`, `CORS_ORIGIN`).

---

## 5. Project Usage & Features

### 5.1 How users access the project

1. Open the live website (GitHub Pages) or run it locally with `npm start`.
2. **Register** a new account (name, email, password) or **sign in** — sign-in/sign-up are validated, sessions persist across page reloads, and the JWT is stored in `localStorage` and sent as `Authorization: Bearer <token>` on every API call.
3. The navbar shows the active mode: **🔗 Backend mode (PostgreSQL)** or **💾 LocalStorage demo mode**.
4. Navigate the protected routes; unauthenticated users are redirected to `/login`.

### 5.2 Main features

- **Authentication & authorisation**
  - Register / login / logout with validation and persistent sessions.
  - Protected CRUD routes — pages require a valid session.
  - Role-based access: Admin can manage all accounts (`/users`); regular users manage their own records.
  - Cross-origin auth works between GitHub Pages and the hosted API (JWT header; optional `SameSite=None; Secure` cookie mode supported).

- **Crops module (full CRUD — Module 1)**
  - **Create:** validated form (name, field, health score, cutting date, harvest quantity), tagged with `createdBy`.
  - **Read:** list with health filter, sorting (date / quantity / health / name), search, loading and empty states, and a read-only detail modal.
  - **Update:** pre-filled edit form; `createdBy` never changes on edit.
  - **Delete:** confirmation modal ("This cannot be undone") — owner or admin only, enforced server-side.

- **Dashboard** — KPI statistics, role-aware cards and charts for a quick operational overview.

- **Real-time updates** — every create/update/delete is broadcast over Socket.IO; all connected tabs refresh instantly. Demo mode uses the `window.storage` event for the same cross-tab effect.

- **Dual-mode data layer** — real PostgreSQL in full-stack mode; `localStorage` in demo mode, with a visible indicator so users always know where their data lives.

- **Automated testing & CI** — Jest + React Testing Library suites for the frontend (`CI=true npm test -- --watchAll=false`), backend tests via `node --test`, and a GitHub Actions workflow that runs tests, builds, and deploys to GitHub Pages on every push.

### 5.3 Module & route summary

| Route | Page | Features |
|---|---|---|
| `/crops` | Crops | Full CRUD, health filter, sort, search, detail view, ownership |
| `/dashboard` | Dashboard | KPI stats, role-aware cards, mode indicator |
| `/login` | Login | Tab switch: Sign in / Create account |
| `/users` | Users | Admin only — register/manage accounts |
| `/crops/create`, edit | CropForm | Field validation, `createdBy` tagging |
| `/crops/:id` | CropDetail | Read-only details, Edit for owners |

---

## 6. Benefits & Advantages

- **Centralised management** — every farm record lives in one system, eliminating scattered files and spreadsheets.
- **Real-time collaboration** — team members see changes the moment they happen, across tabs and devices, eliminating stale data.
- **Data integrity & persistence** — PostgreSQL stores all records durably; nothing is hardcoded, and data survives restarts and device changes.
- **Security** — hashed passwords, JWT sessions, role-based permissions and per-record ownership checks enforced on the server, not just the UI.
- **Transparency & accountability** — each record is tagged with its creator, so responsibility for entries is always clear.
- **Better decision making** — dashboards and reports turn raw records into actionable KPIs (yield, health, expenses, stock).
- **Cost-effective & accessible** — the frontend is hosted free on GitHub Pages and the backend on affordable cloud services; it runs in any modern browser, including mobile.
- **Developer-friendly** — environment-driven configuration (`.env.example` provided), automated tests, CI/CD deployment, and a demo mode that needs no server for quick evaluation.
- **Scalable foundation** — modular backend (routes/controllers/models separated, reusable CRUD factory) makes adding new modules straightforward.

---

## 7. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19 (Create React App), React Router v7 (HashRouter), Redux Toolkit + React Redux, Axios, Bootstrap 5, Recharts, socket.io-client |
| **Backend** | Node.js, Express, Socket.IO, JSON Web Tokens (JWT), bcrypt-style password hashing, CORS middleware |
| **Database** | PostgreSQL via Sequelize ORM (SQLite-compatible for local tests), automatic `sync`/migrations on startup, SSL support for hosted instances (Neon/Render) |
| **Testing** | Jest, React Testing Library (`@testing-library/react`, `jest-dom`), Node built-in test runner (`node --test`) for backend |
| **Deployment** | GitHub Pages (static frontend), GitHub Actions CI/CD workflow, `gh-pages` package, Render (Node API) + Neon (hosted PostgreSQL) |
| **Tooling / Config** | Environment variables (`.env` / `.env.example`) for `REACT_APP_API_BASE_URL`, `DATABASE_URL`, `PORT`, `JWT_SECRET`, `CORS_ORIGIN`; npm scripts for start/build/test/deploy |

---

## 8. Future Scope

1. **Mobile application** — React Native or Progressive Web App (PWA) with offline support for field use without connectivity.
2. **Advanced analytics & forecasting** — yield prediction using historical data and machine learning, weather API integration, and trend forecasting.
3. **Notifications** — email/SMS/push alerts for low inventory, upcoming cutting dates, overdue tasks and order status changes.
4. **Full inventory & order lifecycle** — purchase orders, supplier management, stock movements and delivery tracking end-to-end.
5. **Multi-farm & team support** — organisations/workspaces, invitations, and finer-grained roles (e.g. Field Worker with read-only or scoped write access).
6. **Audit logs & versioning** — complete change history per record for compliance and traceability.
7. **Image & document uploads** — attach field photos, invoices and receipts to records via cloud storage (S3/Cloudinary).
8. **Internationalisation (i18x)** — multi-language support (English/Urdu) for wider adoption.
9. **Maps & geolocation** — field plots visualised on interactive maps with satellite imagery.
10. **API hardening** — rate limiting, refresh tokens, email verification and two-factor authentication.

---

## Student Information & Signature

| Field | Student Entry |
|---|---|
| Student Name | Hamna Yahya |
| Batch | Batch 6 — U Devs |
| Project Name | AgriCore — Smart Agriculture Management System |
| Submission Date | 28 November 2026 |
| Student Signature | *Hamna Yahya* |

---

### Final Note

This documentation has been prepared according to professional standards followed in the software development and technology industry, demonstrating creativity, technical understanding and problem-solving skills through the complete design and implementation of the AgriCore full-stack platform.

---

**Prepared & Assigned By:**
**U Devs (SMC-PRIVATE) LIMITED**

All Rights Reserved by U Devs | Full-Stack Project Documentation
