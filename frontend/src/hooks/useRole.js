import { useAuth } from "../context/AuthContext.js";

/* Role helper: role, isAdmin, canEdit/canDelete (admin only), canAdd. */
export default function useRole() {
  const { user, isAdmin } = useAuth();
  const role = user ? user.role : null;
  return {
    role,
    isAdmin,
    canEdit: isAdmin,
    canDelete: isAdmin,
    canAdd: Boolean(role),
  };
}
