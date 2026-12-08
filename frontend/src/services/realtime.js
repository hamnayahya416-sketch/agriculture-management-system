/* =====================================================================
   realtime.js — Module 1 live updates (crops).

   · Demo mode (no REACT_APP_API_URL): the `storage` event fires in every
     other tab of the same browser when localStorage changes, so a change
     made in tab A is re-read in tab B without a refresh.
   · Backend mode: a Socket.IO connection receives `crops:changed`
     broadcasts from the Express server after every create/update/delete.

   startRealtime(store) is called once from src/index.js;
   reconnectRealtime() is called by the AuthContext after sign-in/out
   so the socket always carries the current JWT.
   ===================================================================== */

import { KEYS } from "./api/index.js";
import { backendEnabled, getToken, serverOrigin } from "./api/http.js";
import { GETCROPS } from "../store/actions/crops/index.js";

let store = null;
let socket = null;
let started = false;
let storageHandler = null;

/* ------------------------------------------------------------ lifecycle */
export function startRealtime(reduxStore) {
  if (started) return;
  started = true;
  store = reduxStore;

  if (backendEnabled()) {
    connectSocket();
  } else if (typeof window !== "undefined" && window.addEventListener) {
    /* Demo mode: another tab wrote to localStorage → re-read the list. */
    storageHandler = (event) => {
      if (!event || event.key !== KEYS.crops) return;
      if (!store) return;
      store.dispatch(GETCROPS());
    };
    window.addEventListener("storage", storageHandler);
  }
}

/* Called after login / logout / session restore (backend mode only). */
export function reconnectRealtime() {
  if (!started || !backendEnabled()) return;
  disconnectSocket();
  connectSocket();
}

/* Testing helper — tears everything down. */
export function stopRealtime() {
  disconnectSocket();
  if (storageHandler && typeof window !== "undefined" && window.removeEventListener) {
    window.removeEventListener("storage", storageHandler);
  }
  storageHandler = null;
  store = null;
  started = false;
}

/* --------------------------------------------------------------- socket */
function connectSocket() {
  if (!backendEnabled() || socket) return;
  const token = getToken();
  if (!token) return; /* signed out — no socket until the next login */
  const origin = serverOrigin();
  /* Dynamic import keeps socket.io-client out of the demo (GitHub Pages) bundle. */
  import("socket.io-client")
    .then(({ io }) => {
      if (socket || !store) return; /* raced or torn down meanwhile */
      socket = io(origin, { auth: { token } });
      socket.on("crops:changed", () => {
        if (store) store.dispatch(GETCROPS());
      });
      /* An expired token surfaces as connect_error; the next successful
         sign-in calls reconnectRealtime() with a fresh token. */
      socket.on("connect_error", () => {});
    })
    .catch(() => {
      /* Offline or blocked — the app keeps working without live updates. */
    });
}

function disconnectSocket() {
  if (!socket) return;
  try {
    socket.removeAllListeners();
    socket.disconnect();
  } catch (err) {
    /* ignore — socket already gone */
  }
  socket = null;
}
