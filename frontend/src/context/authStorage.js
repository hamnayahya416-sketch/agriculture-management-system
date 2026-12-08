/* =====================================================================
   authStorage.js — localStorage backing for the AuthContext.
   Users live under "agricore_users", the session under "agricore_session".
   Exactly one account is seeded on first load: the default admin.
   ===================================================================== */

import { hashPassword } from "./passwords.js";

export const USERS_KEY = "agricore_users";
export const SESSION_KEY = "agricore_session";

export const DEFAULT_ADMIN = {
  fullName: "Administrator",
  email: "admin@agricore.com",
  password: "Admin@123",
  role: "admin",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function store() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    return window.localStorage;
  } catch (err) {
    return null;
  }
}

function readJson(key, fallback) {
  const ls = store();
  if (!ls) return fallback;
  try {
    const raw = ls.getItem(key);
    if (raw === null || raw === undefined || raw === "") return fallback;
    const parsed = JSON.parse(raw);
    return parsed === undefined ? fallback : parsed;
  } catch (err) {
    return fallback;
  }
}

function writeJson(key, value) {
  const ls = store();
  if (!ls) return false;
  try {
    ls.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`AgriCore: could not save "${key}" to localStorage.`, err);
    return false;
  }
}

function removeKey(key) {
  const ls = store();
  if (!ls) return false;
  try {
    ls.removeItem(key);
    return true;
  } catch (err) {
    return false;
  }
}

/* --------------------------------------------------------------- users */
export function readUsersRaw() {
  const list = readJson(USERS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function writeUsers(users) {
  return writeJson(USERS_KEY, Array.isArray(users) ? users : []);
}

/* The shape every component sees — never includes the password hash.
   Role comparison is case-insensitive (the API returns "Admin"/"Manager"). */
export function toPublicUser(record) {
  if (!record) return null;
  return {
    id: record.id,
    fullName: record.fullName || record.email || "",
    email: record.email,
    role: String(record.role || "").toLowerCase() === "admin" ? "admin" : "user",
    displayName: record.fullName || record.email || "",
  };
}

export function publicUsers(records) {
  return (records || []).map(toPublicUser);
}

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export function isValidEmail(email) {
  return EMAIL_RE.test(normalizeEmail(email));
}

/* Seeds the single default admin the first time the app loads. */
export async function ensureSeeded() {
  const users = readUsersRaw();
  if (users.length > 0) return users;
  const seeded = [
    {
      id: "USR-001",
      fullName: DEFAULT_ADMIN.fullName,
      email: DEFAULT_ADMIN.email,
      passwordHash: await hashPassword(DEFAULT_ADMIN.password),
      role: "admin",
      createdAt: new Date().toISOString(),
    },
  ];
  writeUsers(seeded);
  return seeded;
}

export function nextUserId(users) {
  let max = 0;
  (users || []).forEach((entry) => {
    const match = String(entry.id || "").match(/(\d+)$/);
    if (match) max = Math.max(max, Number(match[1]));
  });
  return `USR-${String(max + 1).padStart(3, "0")}`;
}

/* ------------------------------------------------------------- session */
export function readSession() {
  const raw = readJson(SESSION_KEY, null);
  if (!raw || typeof raw !== "object") return null;
  const user = raw.user && typeof raw.user === "object" ? raw.user : null;
  if (!user || !user.email) return null;
  return toPublicUser(user);
}

/* The raw record ({ user, token }) — the token is read by the axios
   interceptor (getToken) and kept here for backend mode sessions. */
export function readSessionRecord() {
  const raw = readJson(SESSION_KEY, null);
  if (!raw || typeof raw !== "object") return null;
  return raw;
}

/* token is optional: demo mode has no JWT, backend mode stores one. */
export function writeSession(user, token) {
  const record = { user: toPublicUser(user) };
  if (token) record.token = token;
  return writeJson(SESSION_KEY, record);
}

export function clearSession() {
  return removeKey(SESSION_KEY);
}
