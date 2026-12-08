import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import {
  IconBell,
  IconChevron,
  IconLogout,
  IconMenu,
  IconUser,
} from "./icons.js";
import { pageTitleFor } from "../../routes/navigations.js";
import { formatTodayLong, formatTimestamp } from "../../utils/formatters.js";
import { useAuth } from "../../context/AuthContext.js";
import { backendEnabled } from "../../services/api/http.js";
import { dismissAlert, dismissAllAlerts, showToast } from "../../store/actions/ui/index.js";
import { selectAlerts } from "../../store/selectors/selectAlerts.js";

export default function Navbar({ onToggle }) {
  const dispatch = useDispatch();
  const location = useLocation();
  const [panelOpen, setPanelOpen] = useState(false);

  const alerts = useSelector(selectAlerts);
  const { user, logout } = useAuth();

  function handleLogout() {
    setPanelOpen(false);
    logout();
    dispatch(showToast({ message: "You have been logged out.", tone: "info" }));
  }

  const roleLabel = user
    ? String(user.role).charAt(0).toUpperCase() + String(user.role).slice(1)
    : "No role";

  return (
    <header className="header">
      <button
        type="button"
        className="icon-btn header__menu"
        onClick={onToggle}
        aria-label="Toggle sidebar"
      >
        <IconMenu size={20} />
      </button>

      <nav className="crumb" aria-label="Breadcrumb">
        <span>AgriCore</span>
        <IconChevron size={14} />
        <b>{pageTitleFor(location.pathname)}</b>
      </nav>

      <div className="header__right">
        <span className="date-box header__date">{formatTodayLong()}</span>

        <div className="bell">
          <button
            type="button"
            className={`icon-btn ${alerts.length > 0 ? "has-alerts" : ""}`.trim()}
            onClick={() => setPanelOpen((value) => !value)}
            aria-label={`Alerts (${alerts.length} active)`}
            aria-expanded={panelOpen}
          >
            <IconBell size={19} />
            {alerts.length > 0 && (
              <span className="bell__count" aria-hidden="true">
                {alerts.length > 9 ? "9+" : alerts.length}
              </span>
            )}
          </button>

          {panelOpen && (
            <>
              <div className="bell__backdrop" onClick={() => setPanelOpen(false)} />
              <div className="bell__panel" role="dialog" aria-label="Alerts">
                <div className="bell__head">
                  <strong>Farm alerts</strong>
                  <span>{alerts.length} active</span>
                </div>
                {alerts.length === 0 ? (
                  <p className="bell__empty">All clear — no alerts right now.</p>
                ) : (
                  <ul>
                    {alerts.map((alert) => (
                      <li key={alert.id}>
                        <span className={`feed-dot feed-dot--${alert.severity}`} />
                        <span className="bell__body">
                          <b>{alert.title}</b>
                          <small>{alert.message}</small>
                        </span>
                        <button
                          type="button"
                          className="bell__dismiss"
                          onClick={() => dispatch(dismissAlert(alert.id))}
                          aria-label={`Dismiss ${alert.title}`}
                        >
                          Dismiss
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {alerts.length > 0 && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm bell__clear"
                    onClick={() => dispatch(dismissAllAlerts(alerts.map((alert) => alert.id)))}
                  >
                    Dismiss all
                  </button>
                )}
                <span className="bell__updated">Checked {formatTimestamp(new Date().toISOString())}</span>
              </div>
            </>
          )}
        </div>

        <div className="user-chip">
          <span className="user-chip__avatar">
            <IconUser size={18} />
          </span>
          <span className="user-chip__text">
            <b>{user ? user.fullName || user.email : "Guest"}</b>
            <small>{roleLabel}</small>
          </span>
        </div>

        {backendEnabled() ? (
          <span className="mode-indicator backend-mode">
            <small>🔗 Backend mode (PostgreSQL)</small>
          </span>
        ) : (
          <span className="mode-indicator localmode">
            <small>💾 LocalStorage demo mode</small>
          </span>
        )}

        <button type="button" className="btn btn--ghost btn--sm" onClick={handleLogout}>
          <IconLogout size={16} />
          Logout
        </button>
      </div>
    </header>
  );
}
