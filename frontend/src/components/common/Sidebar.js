import { useDispatch, useSelector } from "react-redux";
import { NavLink } from "react-router-dom";
import { IconClose, IconLeaf } from "./icons.js";
import { NAV } from "../../routes/navigations.js";
import { closeSidebar } from "../../store/actions/ui/index.js";
import { useAuth } from "../../context/AuthContext.js";
import {
  selectSidebarCollapsed,
  selectSidebarOpen,
} from "../../store/selectors/entitySelectors.js";

export default function Sidebar() {
  const dispatch = useDispatch();
  const open = useSelector(selectSidebarOpen);
  const collapsed = useSelector(selectSidebarCollapsed);
  const { user, isAdmin } = useAuth();
  const role = user ? user.role : null;

  /* Items may declare `roles`; only those entries are shown to other roles. */
  const visibleNav = NAV.map((section) => ({
    ...section,
    items: section.items.filter(
      (item) =>
        !item.roles ||
        item.roles.some(
          (allowed) => String(allowed).toLowerCase() === String(role || "").toLowerCase()
        )
    ),
  })).filter((section) => section.items.length > 0);

  return (
    <>
      {open && <div className="sidebar-overlay" onClick={() => dispatch(closeSidebar())} />}

      <aside
        className={`sidebar ${open ? "is-open" : ""} ${collapsed ? "is-collapsed" : ""}`.trim()}
        aria-label="Sidebar"
      >
        <div className="sidebar__brand">
          <span className="brand__mark">
            <IconLeaf size={20} />
          </span>
          <span className="brand__text">
            <b>AgriCore</b>
            <small>Smart Agriculture Management System</small>
          </span>
          <button
            type="button"
            className="icon-btn sidebar__close"
            onClick={() => dispatch(closeSidebar())}
            aria-label="Close sidebar"
          >
            <IconClose size={18} />
          </button>
        </div>

        <nav className="sidebar__nav">
          {visibleNav.map((section) => (
            <div className="nav-group" key={section.group}>
              <span className="nav-group__label">{section.group}</span>
              {section.items.map((item) => {
                const IconCmp = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `nav-item ${isActive ? "is-active" : ""}`.trim()
                    }
                    onClick={() => dispatch(closeSidebar())}
                    title={item.label}
                  >
                    <IconCmp size={18} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar__foot">
          <span>AgriCore v2.0</span>
          <span>{isAdmin ? "Admin" : "User"} mode</span>
        </div>
      </aside>
    </>
  );
}
