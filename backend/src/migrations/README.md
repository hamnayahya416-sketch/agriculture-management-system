# Migrations

Schema changes for the AgriCore API.

## How the schema is managed today

This project uses **Sequelize `sync()`** instead of a migration runner: every
model in `../models/` is created/updated when the server starts
(`npm start`) or when the database is prepared (`npm run seed`).

* `DB_SYNC=true` → `sequelize.sync({ alter: true })` adds missing columns to
  existing tables. Never enable it for a production database you care about.
* `DB_SYNC=false` (the `.env.example` default) → no automatic schema changes;
  apply them yourself.

Run `npm run test:db` first to confirm the credentials, then `npm run seed`
to create the tables and the demo data.

## Adding a migration

If you move to real migrations (e.g. `umzug` or `sequelize-cli`), put each
file here as **camelCase**, ordered by name:

```text
src/migrations/
├── 20260101CreateUsers.js
├── 20260102CreateCrops.js
└── ...
```

Each file exports `up(queryInterface, Sequelize)` and `down(queryInterface, Sequelize)`.
