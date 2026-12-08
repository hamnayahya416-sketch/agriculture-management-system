/* CORS policy shared by the express app (src/app.js) and the server entry
   point (src/server.js — Socket.IO applies the same origin check).

   Allowed origins come from the comma separated CORS_ORIGIN variable:
   http://localhost:* (any port) and https://YOUR-USERNAME.github.io. */

require("dotenv").config();

const rawOrigins =
  process.env.CORS_ORIGIN ||
  "http://localhost:3000,https://hamnayahya416-sketch.github.io";
const origins = rawOrigins.split(",").map((value) => value.trim()).filter(Boolean);

function allowedOrigin(origin) {
  if (!origin) return true; // no origin (local testing, curl, etc.)
  if (origins.includes(origin)) return true;
  // Accept http://localhost with any port (dev server, CRA, vite…)
  if (origin.startsWith("http://localhost")) return true;
  return false;
}

const corsOptions = {
  origin(origin, callback) {
    if (allowedOrigin(origin)) return callback(null, true);
    return callback(new Error(`Origin ${origin} is not allowed by CORS.`));
  },
  credentials: false,
};

module.exports = { origins, allowedOrigin, corsOptions };
