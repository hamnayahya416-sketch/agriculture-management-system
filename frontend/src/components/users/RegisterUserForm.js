import { useState } from "react";
import { useDispatch } from "react-redux";
import Card from "../common/Card.js";
import { useAuth } from "../../context/AuthContext.js";
import { showToast } from "../../store/actions/ui/index.js";

const emptyForm = {
  fullName: "",
  email: "",
  password: "",
  confirm: "",
  role: "user",
};

/* Admin-only "Register User" section: creates accounts dynamically in
   the AuthContext (stored hashed under agricore_users). */
export default function RegisterUserForm() {
  const dispatch = useDispatch();
  const { registerUser } = useAuth();

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setDone("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setDone("");
    const result = await registerUser({
      fullName: form.fullName,
      email: form.email,
      password: form.password,
      confirm: form.confirm,
      role: form.role,
    });

    if (!result.ok) {
      setErrors(result.errors || { form: "Could not register the user." });
      const first = Object.values(result.errors || {})[0];
      dispatch(showToast({ tone: "error", message: first || "Could not register the user." }));
      return;
    }

    setErrors({});
    setForm({ ...emptyForm });
    const message = `${result.user.fullName} can now sign in with ${result.user.email}.`;
    setDone(message);
    dispatch(showToast({ tone: "success", message: `User ${result.user.email} registered.` }));
  }

  return (
    <Card
      title="Register User"
      subtitle="Create a new account — the password is stored hashed, never in plain text"
    >
      <form onSubmit={handleSubmit} noValidate>
        {errors.form && (
          <div className="form-error" role="alert">
            {errors.form}
          </div>
        )}

        <div className="form-grid">
          <label className="field">
            <span>Full name *</span>
            <input
              type="text"
              name="fullName"
              autoComplete="off"
              placeholder="e.g. Farm Manager"
              value={form.fullName}
              onChange={handleChange}
              aria-invalid={Boolean(errors.fullName)}
            />
            {errors.fullName && <em>{errors.fullName}</em>}
          </label>

          <label className="field">
            <span>Email *</span>
            <input
              type="email"
              name="email"
              autoComplete="off"
              placeholder="e.g. user@example.com"
              value={form.email}
              onChange={handleChange}
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email && <em>{errors.email}</em>}
          </label>

          <label className="field">
            <span>Password *</span>
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder="Minimum 6 characters"
              value={form.password}
              onChange={handleChange}
              aria-invalid={Boolean(errors.password)}
            />
            {errors.password && <em>{errors.password}</em>}
          </label>

          <label className="field">
            <span>Confirm password *</span>
            <input
              type="password"
              name="confirm"
              autoComplete="new-password"
              placeholder="Repeat the password"
              value={form.confirm}
              onChange={handleChange}
              aria-invalid={Boolean(errors.confirm)}
            />
            {errors.confirm && <em>{errors.confirm}</em>}
          </label>

          <label className="field">
            <span>Role *</span>
            <select name="role" value={form.role} onChange={handleChange}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </label>
        </div>

        {done && (
          <p className="form-done-note" role="status">
            {done}
          </p>
        )}

        <div className="form-actions">
          <button type="submit" className="btn">
            Register user
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              setForm({ ...emptyForm });
              setErrors({});
              setDone("");
            }}
          >
            Clear
          </button>
        </div>
      </form>
    </Card>
  );
}
