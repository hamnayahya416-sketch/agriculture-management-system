/* USER controller — register, login, logout, get me, admin user CRUD. */

const bcrypt = require("bcryptjs");
const { Op } = require("sequelize");
const { User, Activity } = require("../models/index.js");
const { sendOk, sendFail } = require("../utils/response.js");
const { generateToken } = require("../utils/generateToken.js");
const { logActivity } = require("../utils/crudFactory.js");
const { deriveUsername } = require("../utils/usernames.js");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* Never exposes the password hash. Role is capitalised for the React app. */
function publicUser(user) {
  if (!user) return null;
  const plain = typeof user.get === "function" ? user.get({ plain: true }) : user;
  return {
    id: plain.id,
    fullName: plain.fullName,
    username: plain.username,
    email: plain.email,
    role: String(plain.role).toLowerCase() === "admin" ? "Admin" : "Manager",
    displayName: plain.fullName || plain.username,
  };
}

function normalizeRole(role) {
  return String(role || "manager").toLowerCase() === "admin" ? "admin" : "manager";
}

async function findByIdentifier(identifier) {
  const value = String(identifier || "").trim().toLowerCase();
  if (value.includes("@")) {
    return User.scope("withPassword").findOne({ where: { email: value } });
  }
  return User.scope("withPassword").findOne({
    where: { [Op.or]: [{ username: value }, { email: value }] },
  });
}

/* ------------------------------------------------------------ register */
/* Public registration always creates a manager account.
   The React sign-up form only collects name + email + password, so a
   unique username is derived from the email when none is supplied. */
async function register(req, res, next) {
  try {
    const { fullName, displayName, username, email, password, confirmPassword } = req.body || {};
    const cleanName = String(fullName || displayName || "").trim();

    if (!cleanName) {
      return sendFail(res, 400, "Full name is required.");
    }
    if (!email || !EMAIL_RE.test(String(email).trim())) {
      return sendFail(res, 400, "Please enter a valid email address.");
    }
    if (!password || String(password).length < 6) {
      return sendFail(res, 400, "Password must be at least 6 characters long.");
    }
    if (!/[A-Za-z]/.test(String(password)) || !/[0-9]/.test(String(password))) {
      return sendFail(res, 400, "Password must contain at least one letter and one number.");
    }
    if (confirmPassword !== undefined && confirmPassword !== password) {
      return sendFail(res, 400, "Passwords do not match.");
    }

    const cleanEmail = String(email).trim().toLowerCase();

    let cleanUser;
    if (username && String(username).trim()) {
      cleanUser = String(username).trim().toLowerCase();
    } else {
      const rows = await User.findAll({ attributes: ["username"] });
      cleanUser = deriveUsername(cleanEmail, rows.map((row) => row.username));
    }

    const taken = await User.findOne({
      where: { [Op.or]: [{ username: cleanUser }, { email: cleanEmail }] },
    });
    if (taken) {
      return sendFail(
        res,
        409,
        taken.email === cleanEmail
          ? "That email address is already registered."
          : "That username is already taken."
      );
    }

    const hashed = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      fullName: cleanName,
      username: cleanUser,
      email: cleanEmail,
      password: hashed,
      role: "manager", // public signup can never create an admin
    });

    await Activity.create({
      user: user.username,
      action: "add",
      entity: "User",
      entityId: String(user.id),
      label: user.username,
      timestamp: new Date(),
    }).catch(() => null);

    return sendOk(res, "Account created. Please sign in.", publicUser(user), 201);
  } catch (err) {
    return next(err);
  }
}

/* ---------------------------------------------------------------- login */
async function login(req, res, next) {
  try {
    const { username, password } = req.body || {};
    if (!username || !String(username).trim()) {
      return sendFail(res, 400, "Username or email is required.");
    }
    if (!password) return sendFail(res, 400, "Password is required.");

    const user = await findByIdentifier(username);
    const valid = user ? await bcrypt.compare(String(password), user.password) : false;
    if (!user || !valid) {
      return sendFail(res, 401, "Invalid username or password.");
    }

    const token = generateToken(user);
    const data = { ...publicUser(user), token };
    return sendOk(res, `Welcome back, ${data.displayName}!`, data);
  } catch (err) {
    return next(err);
  }
}

/* --------------------------------------------------------------- logout */
/* JWT is stateless — the client also clears its stored token. */
async function logout(req, res) {
  return sendOk(res, "Signed out.", null);
}

/* ------------------------------------------------------------------- me */
async function me(req, res) {
  return sendOk(res, "Session valid.", publicUser(req.user));
}

/* ------------------------------------------------------------- admin CRUD */
async function getAllUsers(req, res, next) {
  try {
    const users = await User.findAll({ order: [["createdAt", "ASC"]] });
    return sendOk(res, "Users loaded.", users.map(publicUser));
  } catch (err) {
    return next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const { fullName, displayName, username, email, password, role } = req.body || {};
    const cleanName = String(fullName || displayName || "").trim();
    if (!cleanName) return sendFail(res, 400, "Full name is required.");
    if (!username || !String(username).trim()) return sendFail(res, 400, "Username is required.");
    if (!email || !EMAIL_RE.test(String(email).trim())) {
      return sendFail(res, 400, "Please enter a valid email address.");
    }
    if (!password || String(password).length < 6) {
      return sendFail(res, 400, "Password must be at least 6 characters long.");
    }

    const cleanUser = String(username).trim().toLowerCase();
    const taken = await User.findOne({
      where: { [Op.or]: [{ username: cleanUser }, { email: String(email).trim().toLowerCase() }] },
    });
    if (taken) {
      return sendFail(res, 409, "That username or email is already in use.");
    }

    const hashed = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      fullName: cleanName,
      username: cleanUser,
      email: String(email).trim().toLowerCase(),
      password: hashed,
      role: normalizeRole(role),
    });

    await logActivity(req, "add", "User", user.id, user.username);
    return sendOk(res, "User created.", publicUser(user), 201);
  } catch (err) {
    return next(err);
  }
}

async function findUserParam(param) {
  const value = String(param || "");
  if (UUID_RE.test(value)) return User.findByPk(value);
  return User.findOne({ where: { username: value.toLowerCase() } });
}

async function updateUser(req, res, next) {
  try {
    const user = await findUserParam(req.params.id);
    if (!user) return sendFail(res, 404, "User not found.");

    const { fullName, displayName, email, password, role } = req.body || {};
    const changes = {};
    const nextName = fullName !== undefined ? fullName : displayName;
    if (nextName !== undefined) changes.fullName = String(nextName).trim();
    if (email !== undefined) {
      const cleanEmail = String(email).trim().toLowerCase();
      if (!EMAIL_RE.test(cleanEmail)) return sendFail(res, 400, "Please enter a valid email address.");
      changes.email = cleanEmail;
    }
    if (role !== undefined) changes.role = normalizeRole(role);
    if (password) {
      if (String(password).length < 6) {
        return sendFail(res, 400, "Password must be at least 6 characters long.");
      }
      changes.password = await bcrypt.hash(String(password), 10);
    }

    await user.update(changes);
    await logActivity(req, "edit", "User", user.id, user.username);
    return sendOk(res, "User updated.", publicUser(user));
  } catch (err) {
    return next(err);
  }
}

async function removeUser(req, res, next) {
  try {
    const user = await findUserParam(req.params.id);
    if (!user) return sendFail(res, 404, "User not found.");
    if (String(user.username) === String(req.user.username)) {
      return sendFail(res, 400, "You cannot delete your own account.");
    }
    const username = user.username;
    await user.destroy();
    await logActivity(req, "delete", "User", null, username);
    /* The React reducer removes the row by username. */
    return sendOk(res, "User removed.", String(username));
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  logout,
  me,
  getAllUsers,
  createUser,
  updateUser,
  removeUser,
  publicUser,
};
