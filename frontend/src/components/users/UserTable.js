import { useState } from "react";
import { useDispatch } from "react-redux";
import Card from "../common/Card.js";
import StatusBadge from "../common/StatusBadge.js";
import EmptyState from "../common/EmptyState.js";
import SearchBar from "../common/SearchBar.js";
import ConfirmModal from "../common/ConfirmModal.js";
import { useAuth } from "../../context/AuthContext.js";
import { showToast } from "../../store/actions/ui/index.js";
import { IconTrash } from "../common/icons.js";

/* Admin-only "Manage Users" table: lists every account and deletes them. */
export default function UserTable() {
  const dispatch = useDispatch();
  const { users, user, removeUser } = useAuth();
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const q = query.trim().toLowerCase();
  const rows = users.filter(
    (entry) =>
      !q ||
      String(entry.fullName || "").toLowerCase().includes(q) ||
      String(entry.email || "").toLowerCase().includes(q) ||
      String(entry.role || "").toLowerCase().includes(q)
  );

  async function confirmDelete() {
    if (!target) return;
    setBusy(true);
    const result = await removeUser(target.email);
    setBusy(false);
    if (result.ok) {
      dispatch(showToast({ tone: "success", message: `${target.email} removed.` }));
      setTarget(null);
    } else {
      dispatch(showToast({ tone: "error", message: result.message }));
    }
  }

  return (
    <>
      <Card
        title="Manage Users"
        subtitle="Everyone who can sign in to the system"
        action={
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search accounts…"
            label="Search accounts"
          />
        }
      >
        {rows.length === 0 ? (
          <EmptyState
            title="No accounts found"
            text="Nothing matches the current filter. Register a new user to begin."
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Full name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((entry) => {
                  const isSelf =
                    user && String(entry.email).toLowerCase() === String(user.email).toLowerCase();
                  return (
                    <tr key={entry.email}>
                      <td>
                        <span className="cell-title">{entry.fullName || "—"}</span>
                        <span className="cell-sub">{entry.id}</span>
                      </td>
                      <td>
                        <span className="cell-title">{entry.email}</span>
                      </td>
                      <td>
                        <StatusBadge tone={entry.role === "admin" ? "green" : "grey"}>
                          {entry.role === "admin" ? "Admin" : "User"}
                        </StatusBadge>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="icon-btn icon-btn--danger"
                            aria-label={`Delete ${entry.email}`}
                            disabled={isSelf || busy}
                            title={
                              isSelf ? "You cannot delete your own account" : "Delete account"
                            }
                            onClick={() => setTarget(entry)}
                          >
                            <IconTrash size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmModal
        open={Boolean(target)}
        title="Delete account?"
        message={
          target ? `${target.fullName || target.email} will lose access to AgriCore.` : ""
        }
        confirmLabel="Delete account"
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </>
  );
}
