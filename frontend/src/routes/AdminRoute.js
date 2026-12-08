import { Link, Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import EmptyState from "../components/common/EmptyState.js";

/* Admin-only area: signed-out visitors go to /login, non-admin roles get
   an "Access denied" screen instead of the page content. */
export default function AdminRoute({ children }) {
  const { user, isAdmin } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (!isAdmin) {
    return (
      <>
        <div className="page-head">
          <div>
            <h1>Access denied</h1>
            <p>This section is restricted to administrators.</p>
          </div>
        </div>
        <EmptyState
          title="Administrators only"
          text="Ask an administrator if you need access to register or manage accounts."
          action={
            <Link className="btn" to="/dashboard">
              Back to Dashboard
            </Link>
          }
        />
      </>
    );
  }

  return children || <Outlet />;
}
