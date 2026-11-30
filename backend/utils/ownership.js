/* Ownership rules for Module 1 (server-side checks).
   Pure functions — no database access — so they are easy to unit test. */

/* Admins may modify any record; everyone else only records they own.
   Records without an owner (legacy rows) are admin-only. */
function isOwnerOrAdmin(ownerId, user) {
  if (!user) return false;
  if (String(user.role || "").toLowerCase() === "admin") return true;
  if (ownerId === undefined || ownerId === null || ownerId === "") return false;
  if (user.id === undefined || user.id === null) return false;
  return String(ownerId) === String(user.id);
}

/* Used by the crop controller: (row, req) → boolean. */
function canModifyRow(row, req) {
  if (!row || !req) return false;
  return isOwnerOrAdmin(row.createdBy, req.user);
}

module.exports = { isOwnerOrAdmin, canModifyRow };
