/* 404 + central error handler — every failure uses the same envelope. */

const { sendFail } = require("../utils/response.js");

function notFound(req, res, next) {
  void next;
  return sendFail(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}

const UNIQUE_MESSAGES = {
  users_username_key: "That username is already taken.",
  users_email_key: "That email address is already registered.",
  buyers_cnic_key: "A buyer with this CNIC already exists.",
  attendance_worker_date_unique: "This worker already has an attendance record for that date.",
};

function friendlyUniqueMessage(err) {
  const first = Array.isArray(err.errors) && err.errors[0] ? err.errors[0] : null;
  const constraint = err.parent && err.parent.constraint ? err.parent.constraint : "";
  if (constraint && UNIQUE_MESSAGES[constraint]) return UNIQUE_MESSAGES[constraint];
  if (first && first.path) {
    if (String(first.path).includes("cnic")) return "A buyer with this CNIC already exists.";
    if (String(first.path).includes("username")) return "That username is already taken.";
    if (String(first.path).includes("email")) return "That email address is already registered.";
  }
  return "That value is already in use.";
}

function errorHandler(err, req, res, next) {
  void next;

  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return sendFail(res, 400, "Image must be 1 MB or smaller.");
    }
    return sendFail(res, 400, err.message || "Upload failed.");
  }
  if (err.name === "SequelizeUniqueConstraintError") {
    return sendFail(res, 409, friendlyUniqueMessage(err));
  }
  if (err.name === "SequelizeValidationError") {
    const message =
      Array.isArray(err.errors) && err.errors[0] ? err.errors[0].message : "Validation failed.";
    return sendFail(res, 400, message);
  }
  if (err.name === "SequelizeForeignKeyConstraintError") {
    return sendFail(res, 409, "This record is still used by other data and cannot be removed.");
  }
  if (err.name === "SequelizeAccessError" || err.name === "SequelizeInvalidResourceError") {
    return sendFail(res, 400, "Invalid value supplied.");
  }
  if (err.type === "entity.parse.failed") {
    return sendFail(res, 400, "Invalid JSON body.");
  }
  if (err.status && err.status < 500) {
    return sendFail(res, err.status, err.message);
  }

  console.error("[backend] unexpected error:", err);
  return sendFail(res, 500, "Server error. Please try again later.");
}

module.exports = { notFound, errorHandler };
