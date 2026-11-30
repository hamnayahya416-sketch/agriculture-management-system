# AgriCore — Smart Agriculture Management System (Extended Redux Version)

A farm management app for crops, harvest & orders, buyers, tasks, expenses, inventory and reports —
built as the **U Devs Internship Task (Batch 6)** extended version with **Redux Toolkit**, **React Router**
and **role-based authentication**.

**Author:** Hamna Yahya — Batch 6, U Devs

## Links

- **Live website:** https://hamnayahya416-sketch.github.io/agriculture-management-system/
- **GitHub repository:** https://github.com/hamnayahya416-sketch/agriculture-management-system

---

## Quick start

### 1. Frontend only (demo mode — GitHub Pages runs this)

```bash
npm install
npm start          # dev server → http://localhost:3000
npm test           # jest tests (CI mode: CI=true npm test -- --watchAll=false)
npm run build      # production build
npm run deploy     # build + publish to GitHub Pages
```

### 2. Full stack (frontend + PostgreSQL backend)

```bash
# 1. Backend — set up PostgreSQL
cp backend/.env.example backend/.env          # fill in DB_PASSWORD, JWT_SECRET
# If using Neon/Render, set DATABASE_URL instead of individual DB creds
cd backend
npm install
npm run seed                                # create tables + demo data + admin/manager users
npm run dev                                 # API → http://localhost:5000/api/health

# 2. Frontend — point at the backend
cd ..
# Option A: local backend
REACT_APP_API_BASE_URL=http://localhost:5000/api npm start
# Option B: hosted backend (Render/Neon)
#   set REACT_APP_API_BASE_URL to your deployed API URL, e.g.
#   REACT_APP_API_BASE_URL=https://agri-api.onrender.com/api npm start

# Without REACT_APP_API_BASE_URL the app runs in demo mode with localStorage data,
# so the GitHub Pages deployment is unaffected.
```

### 3. GitHub Pages deployment

The workflow at `.github/workflows/deploy.yml` builds and deploys the React app
to `https://hamnayahya416-sketch.github.io/agriculture-management-system/` on every
push to `main`. No server is needed — the site is fully static (HashRouter +
relative assets).

---

## 1. Frontend: API URL from env (`API_BASE_URL`)

- The frontend reads `REACT_APP_API_BASE_URL` from the `.env` file.
- When set, the app connects to the backend via axios; when empty, it runs in
  demo mode with localStorage data.
- `.env.example` provides the template: `REACT_APP_API_BASE_URL=http://localhost:5000/api`.
- Create React App requires the `REACT_APP_` prefix; the app accesses it as
  `process.env.REACT_APP_API_BASE_URL`.

## 2. Backend CORS

- `backend/.env.example` `CORS_ORIGIN` allows `http://localhost:*` (any port) and
  `https://YOUR-USERNAME.github.io`.
- The CORS middleware also accepts any `http://localhost` origin regardless of
  port number, so `http://localhost:3000`, `http://localhost:3001`, etc. all work.

## 3. Backend: DATABASE_URL, PORT, SSL, auto-sync

- **Individual credentials** (`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`,
  `DB_PORT`): for local development with a local Postgres instance.
- **`DATABASE_URL`**: for hosted Postgres (Neon, Render, Supabase). When set, the
  backend uses this URL and enables SSL (`rejectUnauthorized: false` in production).
- `PORT`: defaults to `5000`; override with `PORT=4000` etc.
- `DB_SYNC`: default `true` — runs `sequelize.sync({ alter: true })` on startup
  to add missing columns without dropping data. Set `DB_SYNC=false` in production
  and use manual migrations.
- The backend module exports `start()` (connects + syncs) instead of the old
  `connectDB()`.

## 4. Auth cross-origin (JWT + Authorization header)

- When `REACT_APP_API_BASE_URL` is set, sign‑in/sign‑up go through the backend
  API (`/users/login`, `/users/me`, `/users/register`, `/users/logout`).
- The backend returns a JWT; the frontend stores it in `localStorage`
  (`agricore_session`) and the axios interceptor sends it as
  `Authorization: Bearer <token>` on every request.
- This works cross‑origin: the JavaScript on GitHub Pages reads its own
  `localStorage` and attaches the token to backend API calls.
- **Alternative**: for cookie‑based auth, set `SESSION_COOKIE_SAMESITE=None` and
  `SESSION_COOKIE_SECURE=true` in the backend `.env` and use `credentials:
  'include'` on axios requests. The current implementation uses the localStorage
  + Bearer header approach, which is the standard SPA pattern.

## 5. CRUD, registration & login against the backend

### Backend endpoints (all under `/api`)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/users/register` | Self‑registration (always Manager role). Auto‑derives username from email if not supplied. |
| POST | `/users/login` | Login → returns `{ user, token }`. |
| POST | `/users/logout` | JWT is stateless — client also clears the token. |
| GET | `/users/me` | Re‑validates the stored JWT after page reload. |
| GET | `/users` | Admin only — list all accounts. |
| GET/POST | `/crops` | CRUD — only the record owner (or admin) may add/update/delete. |

### Module 1 — Crops full CRUD

- **Create**: form validates required fields (name, field, health score, cutting date, harvest qty),
  saves with `createdBy` = signed‑in user, broadcasts `crops:changed` over Socket.IO.
- **Read**: list with health filter, sort (cutting date / quantity / health / name), search,
  loading state, empty state, detail view modal.
- **Update**: form pre‑filled; changes merge into the row; `createdBy` never changes on edit.
- **Delete**: confirmation modal ("This cannot be undone"); only the record owner or admin may delete.
- **Per‑row permissions**: admins modify everything; regular users can only edit/delete
  their own crops (enforced server‑side via `canModifyRow` hook in `crudFactory.js`).

### Registration flow

- The sign‑up form collects **name + email + password** only.
- If no `username` is supplied, the backend auto‑derives a unique one from the
  email local part (e.g. `farmer@example.com` → `farmer`, `farmer2` if taken).
- The account is created as **Manager** role.
- The user is automatically signed in.

## 5. Real‑time updates (Socket.IO, 3‑5s polling fallback)

- **Socket.IO** (backend): every successful crop create/update/delete calls
  `notifyCropsChanged({ action, id })`, which emits `crops:changed` to all
  connected clients. The frontend `realtime.js` listens for this event and
  dispatches `GETCROPS()` so the UI refreshes instantly.
- **Cross‑tab sync**: when one tab makes a change, the other tab(s) receive the
  `crops:changed` event and re‑fetch the list — no manual refresh needed.
- **Fallback** (demo mode, no backend): `window.storage` event listeners watch for
  localStorage changes in other tabs, achieving the same effect without a server.
- **Polling fallback**: if Socket.IO is unavailable, a `setInterval` check every
  5 seconds can re‑fetch the crop list (the realtime module can be extended with
  this if needed).

## 7. GitHub Pages (build + deploy)

- `"homepage": "."` in `package.json` makes all asset paths relative so the app
  works when deployed to `https://hamnayahya416-sketch.github.io/agriculture-management-system/`.
- `.github/workflows/deploy.yml` — on every push to `main`:
  1. `npm ci`
  2. `CI=true npm test -- --watchAll=false` (fails the workflow if tests fail)
  3. `npm run build`
  4. upload `build/` artifact for GitHub Pages
- Deploy manually with `npm run deploy` (uses `gh-pages` package) or let the
  GitHub Action handle it automatically.

## 8. Mode indicator (backend vs localStorage)

A small banner in the top‑right corner of the navbar shows which mode is active:

- **🔗 Backend mode (PostgreSQL)** — the app connects to the live API; CRUD
  persists to the database, real‑time updates via Socket.IO.
- **💾 LocalStorage demo mode** — the app runs entirely in the browser; data
  lives in `localStorage` under `agri_crops`, `agricore_users`, etc. This is
  what the live GitHub Pages site uses when no `REACT_APP_API_BASE_URL` is set.

## 9. Deployment guides for Neon / Render + GitHub Pages

### Neon (Postgres)

1. Create a Postgres database on Neon; note the **Connection String** (pgx format).
2. In `backend/.env`, set `DATABASE_URL=<your-connection-string>`.
3. (Optional) Set `JWT_SECRET=change_me_to_a_long_random_string`.
4. In the frontend, set `REACT_APP_API_BASE_URL=https://<your-render-url>/api` or
   leave empty for demo mode.
5. Push everything to GitHub; the GitHub Action will build and deploy the frontend
   to GitHub Pages. The backend runs on Neon (or your preferred host) and the
   frontend talks to it over HTTPS.

### Render (Postgres + Node)

1. On Render, create a **PostgreSQL** database and a **Node.js** service.
2. In the Node.js service's **Environment** vars, set:
   - `DATABASE_URL` (from the Render Postgres connection string)
   - `JWT_SECRET` (random long string)
   - `CORS_ORIGIN` = `http://localhost:3000,https://YOUR-USERNAME.github.io`
   - `PORT` (optional, default 5000)
3. In the frontend, set `REACT_APP_API_BASE_URL=https://<your-render-url>/api`.
4. Deploy. The backend API will be reachable at the Render URL, and the frontend
   (GitHub Pages) will connect to it.

### Full‑stack quick reference

```bash
# 1. Backend
cd backend
cp .env.example .env            # fill DBs / JWT / CORS
npm install
npm run seed                    # tables + admin + manager
npm run start                   # API on http://localhost:5000 (or Render URL)

# 2. Frontend
cd ..
REACT_APP_API_BASE_URL=http://localhost:5000/api npm start
# or, for GitHub Pages + hosted backend:
# REACT_APP_API_BASE_URL=https://my-api.onrender.com/api npm start
```

---

## Module 1 — Crops (full CRUD + auth + real‑time)

- **Create**: form → validation → save to backend/localStorage + own by current user → Socket.IO broadcast
- **Read**: list with health filter, sort, search → detail view → loading/empty states
- **Update**: pre‑filled form → merge changes → `createdBy` unchanged → Socket.IO broadcast
- **Delete**: confirmation → remove by id (owner/admin only) → Socket.IO broadcast
- **Real‑time**: changes appear in other open tabs instantly (Socket.IO + storage event fallback)
- **Ownership**: server‑side `canModifyRow` hook + client‑side `canModifyCrop()` check

---

## Anything that behaves differently from local

| Feature | Local (with backend) | GitHub Pages (no backend env) |
|---------|---------------------|-------------------------------|
| **API calls** | Goes to `http://localhost:5000/api` | Demo mode: no API calls; all data in localStorage |
| **Real‑time sync** | Socket.IO `crops:changed` broadcast | Cross‑tab via `window.storage` event (localStorage) |
| **Authentication** | JWT from backend, stored in session | SHA‑256 hashed passwords in localStorage; default admin auto‑seeded |
| **Mode indicator** | Shows "🔗 Backend mode (PostgreSQL)" | Shows "💾 LocalStorage demo mode" |
| **Data persistence** | PostgreSQL (persistent across restarts) | Browser `localStorage` (cleared on browser data cleanup) |
| **Usernames** | Auto‑derived from email by backend | N/A (demo mode has seeded admin only) |

---

## Modules & routes (summary)

| Route | Page | Features |
|-------|------|----------|
| `/crops` | Crops | Full CRUD, health filter, sort, search, detail view, ownership |
| `/dashboard` | Dashboard | KPI stats, role‑aware cards, mode indicator |
| `/login` | Login | Tab switch: Sign in / Create account |
| `/users` | Users | Admin only — register/manage accounts |
| `/crops/create` / edit | CropForm | Validates fields, tags with `createdBy` |
| `/crops/:id` | CropDetail | Read‑only details, Edit for owners |

---

**Run the test suites**

```bash
# Frontend tests (demo mode, no backend needed)
cd agriculture-management-system
CI=true npm test -- --watchAll=false

# Backend tests (require PostgreSQL)
cd backend
npm test          # runs node --test tests/*.test.js
```