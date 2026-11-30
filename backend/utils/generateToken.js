const jwt = require("jsonwebtoken");

const SECRET = process.env.JWT_SECRET;
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

if (!SECRET) {
  console.warn("WARNING: JWT_SECRET is not set — add it to backend/.env");
}

/* Signs a token for a user (never contains the password). */
function generateToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    SECRET || "insecure_dev_secret",
    { expiresIn: EXPIRES_IN }
  );
}

/* Verifies a token and returns its payload, or throws. */
function verifyToken(token) {
  return jwt.verify(token, SECRET || "insecure_dev_secret");
}

module.exports = { generateToken, verifyToken };
