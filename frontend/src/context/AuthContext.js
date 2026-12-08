/* =====================================================================
   AuthContext — single source of truth for authentication.
   · Demo mode (no REACT_APP_API_URL — what GitHub Pages runs):
     users list + session persisted in localStorage
     ("agricore_users" / "agricore_session"), one default admin seeded
     on first load, passwords stored as SHA-256 hashes.
   · Backend mode (REACT_APP_API_URL set): sign-in, sign-up, sign-out
     and session restore go through the Express API (JWT). The session
     record keeps the token so every CRUD call carries
     "Authorization: Bearer <token>".
   · Mirrors the session into the Redux user slice so the existing
     selectors (selectCanModify, selectCurrentRole …) keep working.
   ===================================================================== */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useDispatch } from "react-redux";
import { SUCCESS, USER_REQUEST } from "../store/utilities.js";
import { hashPassword, verifyPassword } from "./passwords.js";
import { backendEnabled, http, getToken, onUnauthorized } from "../services/api/http.js";
import { reconnectRealtime } from "../services/realtime.js";
import {
  DEFAULT_ADMIN,
  clearSession,
  ensureSeeded,
  isValidEmail,
  nextUserId,
  normalizeEmail,
  publicUsers,
  readSession,
  readUsersRaw,
  toPublicUser,
  writeSession,
  writeUsers,
} from "./authStorage.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const dispatch = useDispatch();
  /* Restored synchronously so protected routes never flash the login page. */
  const [user, setUser] = useState(() => readSession());
  const [users, setUsers] = useState([]);

  const publishUsers = useCallback(
    (records) => {
      const list = publicUsers(records);
      setUsers(list);
      dispatch(SUCCESS(USER_REQUEST.GET_ALL_USERS_SUCCESS, list));
      return list;
    },
    [dispatch]
  );

  /* ------------------------------------------------------ backend mode */
  /* POST /users/login → { …user, token }; the token is kept in the
     session record and attached to every request by the axios interceptor. */
  const backendLogin = useCallback(
    async (email, password) => {
      const res = await http.post("/users/login", {
        username: String(email || "").trim(),
        password: String(password || ""),
      });
      if (!res.data.succeeded) {
        return { ok: false, message: res.data.message || "Invalid email or password." };
      }
      const data = res.data.data || {};
      const signedIn = toPublicUser(data);
      writeSession(signedIn, data.token);
      setUser(signedIn);
      dispatch(SUCCESS(USER_REQUEST.LOGIN_SUCCESS, signedIn));
      reconnectRealtime();
      /* Best effort — only admins may read the list (403 is ignored). */
      http.get("/users").then((list) => {
        if (list.data.succeeded && Array.isArray(list.data.data)) publishUsers(list.data.data);
      });
      return { ok: true, user: signedIn };
    },
    [dispatch, publishUsers]
  );

  /* GET /users/me re-validates the stored JWT after a page refresh. */
  const restoreBackendSession = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    const res = await http.get("/users/me");
    if (res.data.succeeded && res.data.data) {
      const signedIn = toPublicUser(res.data.data);
      writeSession(signedIn, token);
      setUser(signedIn);
      dispatch(SUCCESS(USER_REQUEST.GET_USER_SUCCESS, signedIn));
      http.get("/users").then((list) => {
        if (list.data.succeeded && Array.isArray(list.data.data)) publishUsers(list.data.data);
      });
      return;
    }
    /* 401 → the interceptor already cleared the stored session. Any other
       failure (server offline) keeps the session so the app still opens. */
    if (!getToken()) {
      setUser(null);
      dispatch(SUCCESS(USER_REQUEST.LOGOUT_SUCCESS, null));
    }
  }, [dispatch, publishUsers]);

  /* --------------------------------------------------------- lifecycle */
  useEffect(() => {
    let cancelled = false;

    if (backendEnabled()) {
      restoreBackendSession().catch(() => {});
      return () => {
        cancelled = true;
      };
    }

    /* Demo mode: seed the default admin, refresh the list, re-validate. */
    (async () => {
      const records = await ensureSeeded();
      if (cancelled) return;
      publishUsers(records);
      const session = readSession();
      if (!session) return;
      const stillExists = records.some(
        (entry) => normalizeEmail(entry.email) === normalizeEmail(session.email)
      );
      if (stillExists) {
        setUser(session);
        dispatch(SUCCESS(USER_REQUEST.GET_USER_SUCCESS, session));
      } else {
        clearSession();
        setUser(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dispatch, publishUsers, restoreBackendSession]);

  /* An expired/invalid JWT clears the session and the React state. */
  useEffect(() => {
    const unsubscribe = onUnauthorized(() => {
      clearSession();
      setUser(null);
      dispatch(SUCCESS(USER_REQUEST.LOGOUT_SUCCESS, null));
      reconnectRealtime();
    });
    return unsubscribe;
  }, [dispatch]);

  /* -------------------------------------------------------------- login */
  const login = useCallback(
    async (email, password) => {
      if (backendEnabled()) return backendLogin(email, password);

      const records = await ensureSeeded();
      publishUsers(records);
      const clean = normalizeEmail(email);
      const found = records.find((entry) => normalizeEmail(entry.email) === clean);
      const valid = found ? await verifyPassword(password, found.passwordHash) : false;
      if (!found || !valid) {
        return { ok: false, message: "Invalid email or password." };
      }
      const signedIn = toPublicUser(found);
      writeSession(signedIn);
      setUser(signedIn);
      dispatch(SUCCESS(USER_REQUEST.LOGIN_SUCCESS, signedIn));
      reconnectRealtime();
      return { ok: true, user: signedIn };
    },
    [backendLogin, dispatch, publishUsers]
  );

  const logout = useCallback(() => {
    if (backendEnabled()) {
      /* JWT is stateless — the server call is best effort, the client
         clears its own session either way. */
      http.post("/users/logout", {}).catch(() => {});
    }
    clearSession();
    setUser(null);
    dispatch(SUCCESS(USER_REQUEST.LOGOUT_SUCCESS, null));
    reconnectRealtime();
  }, [dispatch]);

  /* ------------------------------------- admin registration (/users page) */
  /* Admin-only registration with full validation. Returns { ok, errors|user }. */
  const registerUser = useCallback(
    async (input) => {
      const payload = input || {};
      const fullName = String(payload.fullName || "").trim();
      const email = normalizeEmail(payload.email);
      const password = String(payload.password || "");
      const confirm = String(payload.confirm === undefined ? "" : payload.confirm);
      const role = String(payload.role || "user").toLowerCase() === "admin" ? "admin" : "user";

      const errors = {};
      if (!fullName) errors.fullName = "Full name is required.";
      if (!payload.email || !String(payload.email).trim()) {
        errors.email = "Email is required.";
      } else if (!isValidEmail(email)) {
        errors.email = "Please enter a valid email address.";
      }
      if (!password) {
        errors.password = "Password is required.";
      } else if (password.length < 6) {
        errors.password = "Password must be at least 6 characters.";
      }
      if (!confirm) {
        errors.confirm = "Please confirm your password.";
      } else if (confirm !== password) {
        errors.confirm = "Passwords do not match.";
      }
      if (Object.keys(errors).length > 0) return { ok: false, errors };

      const records = await ensureSeeded();
      if (records.some((entry) => normalizeEmail(entry.email) === email)) {
        return { ok: false, errors: { email: "That email address is already registered." } };
      }

      const record = {
        id: nextUserId(records),
        fullName,
        email,
        passwordHash: await hashPassword(password),
        role,
        createdAt: new Date().toISOString(),
      };
      const next = [...records, record];
      if (!writeUsers(next)) {
        return {
          ok: false,
          errors: { form: "Storage is full — the user was not saved." },
        };
      }
      publishUsers(next);
      return { ok: true, user: toPublicUser(record) };
    },
    [publishUsers]
  );

  /* ------------------------------------------------- self-registration */
  /* Public sign-up (login page). Validation runs before any request so
     the error messages appear instantly; the backend re-validates too.
     Returns { ok, errors|user } — errors is keyed by field. */
  const register = useCallback(
    async (input) => {
      const payload = input || {};
      const fullName = String(payload.fullName || "").trim();
      const email = normalizeEmail(payload.email);
      const password = String(payload.password || "");
      const confirm = String(payload.confirm === undefined ? "" : payload.confirm);

      const errors = {};
      if (!fullName) errors.fullName = "Full name is required.";
      if (!payload.email || !String(payload.email).trim()) {
        errors.email = "Email is required.";
      } else if (!isValidEmail(email)) {
        errors.email = "Please enter a valid email address.";
      }
      if (!password) {
        errors.password = "Password is required.";
      } else if (password.length < 6) {
        errors.password = "Password must be at least 6 characters.";
      }
      if (!confirm) {
        errors.confirm = "Please confirm your password.";
      } else if (confirm !== password) {
        errors.confirm = "Passwords do not match.";
      }
      if (Object.keys(errors).length > 0) return { ok: false, errors };

      if (backendEnabled()) {
        const res = await http.post("/users/register", {
          fullName,
          email,
          password,
          confirmPassword: confirm,
        });
        if (!res.data.succeeded) {
          const message = res.data.message || "Could not create the account.";
          const fieldErrors = {};
          if (/already registered|already in use|already taken/i.test(message)) {
            fieldErrors.email = message;
          } else {
            fieldErrors.form = message;
          }
          return { ok: false, errors: fieldErrors };
        }
        /* Sign the new user in straight away. */
        const signedIn = await backendLogin(email, password);
        if (!signedIn.ok) {
          return { ok: false, errors: { form: signedIn.message } };
        }
        return signedIn;
      }

      /* Demo mode: store the account locally, then sign in. */
      const created = await registerUser({ fullName, email, password, confirm, role: "user" });
      if (!created.ok) return created;
      return login(email, password);
    },
    [backendLogin, login, registerUser]
  );

  const removeUser = useCallback(
    async (email) => {
      const clean = normalizeEmail(email);
      if (user && normalizeEmail(user.email) === clean) {
        return { ok: false, message: "You cannot delete your own account." };
      }
      const records = readUsersRaw();
      const next = records.filter((entry) => normalizeEmail(entry.email) !== clean);
      if (next.length === records.length) {
        return { ok: false, message: "User not found." };
      }
      if (next.length === 0) {
        return { ok: false, message: "At least one account must remain." };
      }
      if (!writeUsers(next)) {
        return { ok: false, message: "Storage is full — the user was not removed." };
      }
      publishUsers(next);
      return { ok: true };
    },
    [user, publishUsers]
  );

  const isAdmin = Boolean(user && String(user.role).toLowerCase() === "admin");

  const value = useMemo(
    () => ({
      user,
      users,
      isAdmin,
      defaultAdmin: DEFAULT_ADMIN,
      login,
      logout,
      register,
      registerUser,
      removeUser,
    }),
    [user, users, isAdmin, login, logout, register, registerUser, removeUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside an <AuthProvider>.");
  return context;
}

export default AuthContext;
