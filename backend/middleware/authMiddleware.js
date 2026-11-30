/* Authentication (JWT) and authorization (role) middleware.
   401 → not signed in / bad token.  403 → signed in but not allowed. */

const User = require("../models/index.js").User;
const { verifyToken } = require("../utils/generateToken.js");
const { sendFail } = require("../utils/response.js");

/* Accepts "Authorization: Bearer <token>" and loads the user. */
async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return sendFail(res, 401, "You are not signed in. Please log in.");

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        return sendFail(res, 401, "Your session has expired. Please sign in again.");
      }
      return sendFail(res, 401, "Invalid token. Please sign in again.");
    }

    const user = await User.findByPk(decoded.id);
    if (!user) return sendFail(res, 401, "This account no longer exists.");

    req.user = {
      id: user.id,
      fullName: user.fullName,
      username: user.username,
      email: user.email,
      role: user.role,
    };
    return next();
  } catch (err) {
    return next(err);
  }
}

/* authorize("admin") or authorize("admin", "manager").
   Roles are compared lowercase so Admin/manager both work. */
function authorize(...roles) {
  const allowed = roles.map((role) => String(role).toLowerCase());
  return function authorizeMiddleware(req, res, next) {
    if (!req.user) return sendFail(res, 401, "You are not signed in.");
    const role = String(req.user.role || "").toLowerCase();
    if (!allowed.includes(role)) {
      return sendFail(res, 403, "You do not have permission to perform this action.");
    }
    return next();
  };
}

module.exports = { protect, authorize };
