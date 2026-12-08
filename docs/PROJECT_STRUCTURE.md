# Project structure

AgriCore is a small monorepo: a **React** single-page app in `frontend/` and an
**Express + PostgreSQL** API in `backend/`. The built site is published from the
repository root so GitHub Pages can serve it from branch `main`.

Run every `npm` command from inside the package you mean:

| I want to…                       | Command                                            |
| -------------------------------- | -------------------------------------------------- |
| develop the UI                   | `cd frontend && npm start`                         |
| test / build the UI              | `cd frontend && npm test` / `npm run build`        |
| publish the site                 | `cd frontend && npm run pages`                     |
| run the API                      | `cd backend && npm run dev`                        |
| seed the database                | `cd backend && npm run seed`                       |
| test the API                     | `cd backend && npm test`                           |

```text
.
├── frontend/                         React app (Create React App 5)
│   ├── package.json                  scripts: start · build · test · pages · deploy (homepage: ".")
│   ├── package-lock.json             locked dependency tree
│   ├── .env.example                  REACT_APP_API_BASE_URL — copy to frontend/.env
│   ├── node_modules/                 installed dependencies (git-ignored)
│   ├── build/                        production output (git-ignored)
│   ├── public/                       index.html, manifest.json, robots.txt, .nojekyll
│   ├── scripts/
│   │   └── publish-pages.js          copies build/ to the repository root for GitHub Pages
│   └── src/
│       ├── index.js                  Provider + HashRouter bootstrap, GET* rehydration dispatches
│       ├── index.css                 design tokens (:root) — colours, spacing, scrollbars, print
│       ├── App.jsx                   route table wrapped in AuthProvider
│       ├── App.test.js               render tests: login page + protected-route guard
│       ├── setupTests.js             jest setup (TextEncoder shim, jest-dom matchers)
│       ├── components/               reusable UI, one folder per feature
│       │   ├── common/               Card, PageHeader, StatCard, EmptyState, Loader, Modal, Toast,
│       │   │                         Navbar, Sidebar, Footer, AppShell, SearchBar, StatusBadge, icons
│       │   ├── auth/                 LoginForm (sign-in / create-account card)
│       │   ├── dashboard/            WeatherCard, AlertsPanel, CropHealth*, CuttingSchedule, gauges
│       │   ├── crops/ buyers/ tasks/ expenses/ harvest/ inventory/
│       │   ├── workers/ attendance/ equipment/ maintenance/ users/ reports/
│       ├── pages/                    route-level views (Login, Dashboard, Crops, HarvestOrders,
│       │                             Buyers, Tasks, Expenses, Inventory, Workers, Attendance,
│       │                             Equipment, Maintenance, Users, Reports, NotFound, ComingSoon)
│       ├── routes/                   navigations.js (menu + page titles), ProtectedRoute, AdminRoute
│       ├── context/                  AuthContext, authStorage (agricore_users / agricore_session),
│       │                             passwords (SHA-256), auth.test.js
│       ├── services/                 everything that talks to a network or a storage adapter
│       │   ├── http.js               axios client: Bearer JWT, 401 → auto sign-out
│       │   ├── index.js              localStorage demo adapter (KEYS, read/write helpers)
│       │   ├── api/<entity>/         per-entity transport (backend call or localStorage)
│       │   ├── realtime.js           Socket.IO client + cross-tab storage events
│       │   └── fake-db/seedData.js   demo seeds used when no API is configured
│       ├── store/                    Redux Toolkit state layer
│       │   ├── index.js              configureStore (+ persist/activity middleware)
│       │   ├── utilities.js          REQUEST/SUCCESS/FAILURE helpers and action-type constants
│       │   ├── actions/<entity>/     thunks (GETCROPS, ADDCROP, …) + ui/ plain action creators
│       │   ├── reducers/             createCrudReducer factory + one slice per entity
│       │   ├── selectors/            memoized derived state (never read state.x directly)
│       │   └── middleware/            persistMiddleware (demo mode), activityLogger (audit trail)
│       ├── utils/                    validators, formatters, id, exportCsv
│       ├── hooks/                    useWeather, useRole, useDebounce, useLocalStorage
│       └── assets/                   chartPalette.js, styles/custom.css
│
├── backend/                          Express + PostgreSQL (Sequelize) API
│   ├── package.json                  scripts: start · dev · seed · test · test:db
│   ├── .env.example                  PORT, CORS_ORIGIN, DB_*, JWT_*, DB_SYNC — copy to backend/.env
│   ├── .env                          real credentials (git-ignored)
│   ├── node_modules/                 installed dependencies (git-ignored)
│   ├── public/Images/                uploaded buyer photos (git-ignored, .gitkeep keeps the folder)
│   └── src/
│       ├── server.js                 ENTRY POINT: dotenv → PostgreSQL → Socket.IO → listen(:5000)
│       ├── app.js                    express app: cors/helmet/morgan/static + 12 route mounts
│       ├── realtime.js               Socket.IO helper — broadcasts `crops:changed`
│       ├── config/
│       │   ├── db.js                 Sequelize instance, connect + sync helpers
│       │   └── cors.js               allowed origins shared by Express and Socket.IO
│       ├── models/                   13 Sequelize models, associations.js, index.js
│       ├── controllers/              request handlers (user, buyer, inventory, activity are custom)
│       ├── routes/                   12 express routers mounted under /api
│       ├── middleware/               authMiddleware (protect/authorize), uploadMiddleware (multer),
│       │                             errorMiddleware (404 + central error handler)
│       ├── migrations/               notes for real migrations (Sequelize sync is the default)
│       ├── seeders/seed.js           creates tables, admin/manager accounts and sample farm data
│       ├── utils/                    crudFactory, crudRoutes, response, ownership, usernames,
│       │                             generateToken, testConnection
│       └── tests/                    node:test suites — ownership, response, usernames
│
├── docs/
│   └── PROJECT_STRUCTURE.md          this file
│
├── static/                           ⚠ published build output (regenerated by `npm run pages`)
├── index.html                        ⚠ published build output — served by GitHub Pages
├── asset-manifest.json               ⚠ published build output
├── manifest.json                     ⚠ published build output
├── robots.txt                        ⚠ published build output
├── .nojekyll                         ⚠ tells GitHub Pages to skip Jekyll
│
├── .github/workflows/deploy.yml      optional CI: npm ci → test → build → deploy Pages
├── .env.example                      environment registry — placeholders only, never real secrets
├── .gitignore                        node_modules, build output, .env files, logs, editor junk
└── README.md                         project overview, tech stack, setup steps, folder tree
```

⚠ Files marked with `⚠` are **generated**: they are the production build copied to
the repository root (`frontend/build/` → `/`) so GitHub Pages can publish straight
from `main`. Never edit them by hand — run `cd frontend && npm run pages`.

## Naming conventions

| Kind                | Convention                  | Example                                    |
| ------------------- | --------------------------- | ------------------------------------------ |
| React components    | PascalCase                  | `components/crops/CropTable.js`            |
| Pages               | PascalCase                  | `pages/HarvestOrders.js`                   |
| Other JS files      | camelCase                   | `services/http.js`, `utils/formatters.js`  |
| Folders             | lowercase / kebab-case      | `seeders/`, `fake-db/`                      |
| Backend files       | camelCase + role suffix     | `cropController.js`, `cropModel.js`, `cropRoutes.js` |
| Env files           | `.env.example` placeholders  | never commit a real `.env`                 |
