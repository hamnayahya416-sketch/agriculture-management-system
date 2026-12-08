/* Express application — CORS, security headers, static photos,
   every API route, 404 and the central error handler.
   The process itself is started by src/server.js. */

require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const { sequelize } = require("./config/db.js");
const { corsOptions } = require("./config/cors.js");
const { notFound, errorHandler } = require("./middleware/errorMiddleware.js");

const app = express();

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

/* Uploaded buyer photos: /images/<file> → backend/public/Images/<file> */
app.use(
  "/images",
  express.static(path.join(__dirname, "..", "public", "Images"), {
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

module.exports = app;
