/* Express application — CORS, security headers, static photos,
   every API route, 404 and the central error handler.
   The server only starts after PostgreSQL answers. */

require("dotenv").config();

const path = require("path");
const http = require("http");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const { sequelize, start: startDB, syncDB } = require("./config/db.js");
const { notFound, errorHandler } = require("./middleware/errorMiddleware.js");
const { initRealtime } = require("./realtime.js");

const app = express();
const PORT = process.env.PORT || 5000;

/* Allowed frontend origins (comma separated in .env).
   Supports http://localhost:* (any port) and https://YOUR-USERNAME.github.io */
const rawOrigins = process.env.CORS_ORIGIN || "http://localhost:3000,https://hamnayahya416-sketch.github.io";
const origins = rawOrigins.split(",").map((value) => value.trim()).filter(Boolean);

function allowedOrigin(origin) {
  if (!origin) return true; // no origin (local testing, curl, etc.)
  // Allow explicit origins
  if (origins.includes(origin)) return true;
  // Allow http://localhost with any port
  if (origin.startsWith("http://localhost")) {
    const portPart = origin.split(":")[2] || "";
    // portPart may include trailing characters like "/" or port number
    // Accept any port configuration
    return true;
  }
  return false;
}

const corsOptions = {
  origin(origin, callback) {
    if (allowedOrigin(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} is not allowed by CORS.`));
  },
  credentials: false,
};

app.use(cors(corsOptions));
app.use(
  helmet({
    /* Photos are opened by the React app on another origin. */
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

/* Uploaded buyer photos: /images/<file> → public/Images/<file> */
app.use(
  "/images",
  express.static(path.join(__dirname, "public", "Images"), {
    dotfiles: "deny",
    index: false,
  })
);

/* --------------------------------------------------------------- routes */
app.get("/api/health", async (req, res) => {
  try {
    await sequelize.authenticate();
    return res.json({
      succeeded: true,
      message: "API is running and the database is connected.",
      data: { status: "ok", database: "connected", time: new Date().toISOString() },
    });
  } catch (err) {
    return res.status(503).json({
      succeeded: false,
      message: "API is running but the database is not reachable.",
      data: { status: "degraded", database: "disconnected", error: err.message },
    });
  }
});

app.use("/api/users", require("./routes/userRoutes.js"));
app.use("/api/crops", require("./routes/cropRoutes.js"));
app.use("/api/orders", require("./routes/orderRoutes.js"));
app.use("/api/buyers", require("./routes/buyerRoutes.js"));
app.use("/api/tasks", require("./routes/taskRoutes.js"));
app.use("/api/expenses", require("./routes/expenseRoutes.js"));
app.use("/api/inventory", require("./routes/inventoryRoutes.js"));
app.use("/api/workers", require("./routes/workerRoutes.js"));
app.use("/api/attendance", require("./routes/attendanceRoutes.js"));
app.use("/api/equipment", require("./routes/equipmentRoutes.js"));
app.use("/api/maintenance", require("./routes/maintenanceRoutes.js"));
app.use("/api/activity", require("./routes/activityRoutes.js"));

app.use(notFound);
app.use(errorHandler);

/* ----------------------------------------------------------- start gate */
async function start() {
  try {
    await startDB();
  } catch (err) {
    /* Socket.IO shares the HTTP server (Module 1 live updates). */
    const server = http.createServer(app);
    initRealtime(server, origins);
    server.listen(PORT, () => {
      console.log(`AgriCore API listening on http://localhost:${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
      console.log(`Realtime: Socket.IO attached (crops:changed broadcasts).`);
    });
  } catch (err) {
    console.error("Could not start the backend:", err.message);
    console.error(
      "Check backend/.env (DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT) and make sure PostgreSQL is running.\n" +
        "Then run:  npm run test:db   and   npm run seed"
    );
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}

module.exports = app;
