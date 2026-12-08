/* =====================================================================
   api/http.js — axios client for the PostgreSQL backend.

   The backend is only used when REACT_APP_API_BASE_URL is defined, e.g.

     REACT_APP_API_BASE_URL=http://localhost:5000/api npm start

   Without that variable the app keeps the localStorage demo data, so the
   GitHub Pages site keeps working exactly as before.
   ===================================================================== */

import axios from "axios";
import { KEYS, readValue, writeValue, removeValue, ok } from "./index.js";

export const API_BASE_URL = String(process.env.REACT_APP_API_BASE_URL || "").replace(/\/+$/, "");

export function backendEnabled() {
  return Boolean(API_BASE_URL);
}

/* http://localhost:5000/api → http://localhost:5000 (photo URLs) */
export function serverOrigin() {
  return API_BASE_URL.replace(/\/api\/?$/, "");
}

/* Turns "/images/photo.jpg" into a full URL the <img> tag can open. */
export function absoluteUrl(path) {
  if (!path) return null;
  if (/^https?:/i.test(path) || path.startsWith("data:")) return path;
  return `${serverOrigin()}${path.startsWith("/") ? path : `/${path}`}`;
}

/* --------------------------------------------------------- session/token */
export function getToken() {
  const session = readValue(KEYS.session, null);
  return session && session.token ? session.token : null;
}

export function saveSession(user, token) {
  writeValue(KEYS.session, { user, token });
  return user;
}

export function clearSession() {
  removeValue(KEYS.session);
}

let unauthorizedHandlers = new Set();

/* Registered by src/index.js (toast) and AuthContext (session cleanup) so an
   expired token signs the user out everywhere. Returns an unsubscribe fn. */
export function onUnauthorized(handler) {
  unauthorizedHandlers.add(handler);
  return () => unauthorizedHandlers.delete(handler);
}

function notifyUnauthorized() {
  unauthorizedHandlers.forEach((handler) => {
    try {
      handler();
    } catch (err) {
      console.warn("AgriCore: unauthorized handler failed.", err);
    }
  });
}

/* ------------------------------------------------------------- axios */
const client = axios.create({ baseURL: API_BASE_URL }); // eslint-disable-line new-parens

client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function failed(message) {
  return { data: { succeeded: false, message: message || "Request failed.", data: null } };
}

/* Never throws: every answer keeps the { succeeded, message, data } shape
   the existing Redux thunks already understand. */
async function call(config) {
  /* A 401 only means "your session expired" when a token was actually sent —
     a failed sign-in attempt (no token) must not trigger the sign-out flow. */
  const hadToken = Boolean(getToken());
  try {
    return await client.request(config);
  } catch (err) {
    const response = err.response;
    const message =
      (response && response.data && response.data.message) ||
      err.message ||
      "Could not reach the server.";
    if (response && response.status === 401 && hadToken) {
      clearSession();
      notifyUnauthorized();
    }
    return failed(message);
  }
}

export const http = {
  get: (path) => call({ method: "get", url: path }),
  post: (path, body) => call({ method: "post", url: path, data: body }),
  put: (path, body) => call({ method: "put", url: path, data: body }),
  del: (path) => call({ method: "delete", url: path }),
  postForm: (path, formData) => call({ method: "post", url: path, data: formData }),
  putForm: (path, formData) => call({ method: "put", url: path, data: formData }),
};

/* Used by api modules that simply echo a success response. */
export const httpOk = (message) => ok(null, message);