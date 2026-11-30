/* Sequelize connection — every credential is read from environment variables.
   Supports two approaches:
   1. Individual creds (DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT) — local dev.
   2. DATABASE_URL — hosted Postgres (Neon, Render, Supabase) with automatic SSL.
   In both cases the pool and logging config apply equally. */

require("dotenv").config();

const { Sequelize } = require("sequelize");

// --- Approach 2: DATABASE_URL (preferred for hosted Postgres) ---
const dbUrl = process.env.DATABASE_URL;

// --- Approach 1: Individual credentials (local dev) ---
const DB_NAME = process.env.DB_NAME || "agriculture_db";
const DB_USER = process.env.DB_USER || "postgres";
const DB_PASSWORD = process.env.DB_PASSWORD || "";
const DB_HOST = process.env.DB_HOST || "localhost";
const DB_PORT = Number(process.env.DB_PORT) || 5432;

let sequelize;

if (dbUrl) {
  // Use DATABASE_URL — enables SSL for hosted Postgres
  sequelize = new Sequelize(dbUrl, {
    logging: process.env.NODE_ENV === "production" ? false : console.log,
    pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
    // Neon / Render etc. need ssl: { rejectUnauthorized: false }
    ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
  });
} else {
  // Use individual credentials
  sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
    host: DB_HOST,
    port: DB_PORT,
    dialect: "postgres",
    logging: process.env.NODE_ENV === "production" ? false : console.log,
    pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
  });
}

/* Synchronize models with the database on startup.
   - In production: only add missing columns (alter: true) — never drop data.
   - In development: force: true to reset tables (optional, for seeding).
   Set DB_SYNC=true to auto-sync on every start; otherwise manual migration is expected. */
const dbSync = process.env.DB_SYNC !== "false"; // default: true

async function syncDB() {
  try {
    await sequelize.sync({ alter: dbSync });
    console.log(`Database synced (alter=${dbSync}).`);
  } catch (err) {
    console.warn("Database sync warning:", err.message);
  }
}

async function start() {
  try {
    await sequelize.authenticate();
    console.log(
      dbUrl
        ? `PostgreSQL connected via DATABASE_URL`
        : `PostgreSQL connected: ${DB_USER}@${DB_HOST}:${DB_PORT}/${DB_NAME}`
    );
    await syncDB();
  } catch (err) {
    console.error("Could not connect to the database:", err.message);
    process.exit(1);
  }
}

module.exports = { sequelize, start, syncDB };