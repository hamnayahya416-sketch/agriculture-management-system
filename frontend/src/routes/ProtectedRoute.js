import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";

/* Unauthenticated visitors are redirected to the login page. */
export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children || <Outlet />;
}
