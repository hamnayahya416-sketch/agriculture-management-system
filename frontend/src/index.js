import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { HashRouter } from "react-router-dom";
import "bootstrap/dist/css/bootstrap-grid.min.css";
import "./index.css";
import "./assets/styles/custom.css";
import store from "./store/index.js";
import {
  GETCROPS,
  GETORDERS,
  GETBUYERS,
  GETTASKS,
  GETEXPENSES,
  GETINVENTORY,
  GETWORKERS,
  GETATTENDANCE,
  GETEQUIPMENT,
  GETMAINTENANCE,
  GETACTIVITY,
} from "./store/actions/index.js";
import App from "./App.jsx";
import { onUnauthorized } from "./services/api/http.js";
import { USER_REQUEST } from "./store/utilities.js";
import { showToast } from "./store/actions/ui/index.js";
import { startRealtime } from "./services/realtime.js";

/* Live updates for Module 1: cross-tab storage events (demo mode) or
   Socket.IO broadcasts (backend mode). */
startRealtime(store);

/* An expired/invalid JWT signs the user out and explains why. */
onUnauthorized(() => {
  store.dispatch({ type: USER_REQUEST.LOGOUT_SUCCESS });
  store.dispatch(
    showToast({ tone: "error", message: "Your session has expired. Please sign in again." })
  );
});

/* Rehydrate every slice through its GET thunk (api -> SUCCESS -> reducer). */
store.dispatch(GETCROPS());
store.dispatch(GETORDERS());
store.dispatch(GETBUYERS());
store.dispatch(GETTASKS());
store.dispatch(GETEXPENSES());
store.dispatch(GETINVENTORY());
store.dispatch(GETWORKERS());
store.dispatch(GETATTENDANCE());
store.dispatch(GETEQUIPMENT());
store.dispatch(GETMAINTENANCE());
store.dispatch(GETACTIVITY());

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <HashRouter>
        <App />
      </HashRouter>
    </Provider>
  </React.StrictMode>
);
