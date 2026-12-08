import { useState } from "react";
import { useDispatch } from "react-redux";
import { IconShield, IconUser } from "../common/icons.js";
import { useAuth } from "../../context/AuthContext.js";
import { isValidEmail } from "../../context/authStorage.js";
import { backendEnabled } from "../../services/api/http.js";
import { showToast } from "../../store/actions/ui/index.js";

/* Sign-in and self-registration share one card; Login.js owns `mode` so the
   page heading can switch with it. Validation messages match the app-wide
   validators (required, valid email, min. 6 characters, matching confirm). */
export default function LoginForm({ mode = "signin", onModeChange }) {
  const dispatch = useDispatch();
  const { login, register, defaultAdmin } = useAuth();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const isRegister = mode === "register";

  function setMode(next) {
    setErrors({});
    setFormError("");
    if (onModeChange) onModeChange(next);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setFormError("");
  }

  function validate() {
    const found = {};
    if (isRegister && !form.fullName.trim()) {
      found.fullName = "Full name is required.";
    }
    if (!form.email.trim()) {
      found.email = "Email is required.";
    } else if (!isValidEmail(form.email)) {
      found.email = "Please enter a valid email address.";
    }
    if (!form.password) {
      found.password = "Password is required.";
    } else if (isRegister && form.password.length < 6) {
      found.password = "Password must be at least 6 characters.";
    }
    if (isRegister) {
      if (!form.confirm) {
        found.confirm = "Please confirm your password.";
      } else if (form.confirm !== form.password) {
        found.confirm = "Passwords do not match.";
      }
    }
    return found;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    setFormError("");
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    const result = isRegister
      ? await register({
          fullName: form.fullName,
          email: form.email,
          password: form.password,
          confirm: form.confirm,
        })
      : await login(form.email, form.password);
    setBusy(false);

    if (!result.ok) {
      if (result.errors) {
        setErrors(result.errors);
        setFormError(result.errors.form || "");
      } else {
        setFormError(result.message || "Something went wrong. Please try again.");
      }
      return;
    }

    if (isRegister) {
      dispatch(
        showToast({
          tone: "success",
          message: `Account created. Welcome, ${form.fullName.trim()}!`,
        })
      );
    }
  }

  function fillDefaultAdmin() {
    setForm((prev) => ({ ...prev, email: defaultAdmin.email, password: defaultAdmin.password }));
    setErrors({});
    setFormError("");
  }

  return (
    <form className="login-form" onSubmit={handleSubmit} noValidate>
      <div className="login-form__icon">
        <IconShield size={26} />
      </div>

      <div className="chip-row" role="tablist" aria-label="Authentication">
        <button
          type="button"
          role="tab"
          aria-selected={!isRegister}
          className={`chip ${!isRegister ? "is-active" : ""}`.trim()}
          onClick={() => setMode("signin")}
        >
          Sign in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isRegister}
          className={`chip ${isRegister ? "is-active" : ""}`.trim()}
          onClick={() => setMode("register")}
        >
          Create account
        </button>
      </div>

      {formError && (
        <div className="form-error" role="alert">
          {formError}
        </div>
      )}

      {isRegister && (
        <label className="field">
          <span>Full name</span>
          <input
            type="text"
            name="fullName"
            autoComplete="name"
            placeholder="e.g. Hamna Yahya"
            value={form.fullName}
            onChange={handleChange}
            aria-invalid={Boolean(errors.fullName)}
          />
          {errors.fullName && <em>{errors.fullName}</em>}
        </label>
      )}

      <label className="field">
        <span>Email</span>
        <input
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          aria-invalid={Boolean(errors.email)}
        />
        {errors.email && <em>{errors.email}</em>}
      </label>

      <label className="field">
        <span>Password</span>
        <input
          type="password"
          name="password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          placeholder="••••••••"
          value={form.password}
          onChange={handleChange}
          aria-invalid={Boolean(errors.password)}
        />
        {errors.password && <em>{errors.password}</em>}
      </label>

      {isRegister && (
        <label className="field">
          <span>Confirm password</span>
          <input
            type="password"
            name="confirm"
            autoComplete="new-password"
            placeholder="••••••••"
            value={form.confirm}
            onChange={handleChange}
            aria-invalid={Boolean(errors.confirm)}
          />
          {errors.confirm && <em>{errors.confirm}</em>}
        </label>
      )}

      <button type="submit" className="btn login-form__submit" disabled={busy}>
        <IconUser size={16} />
        {busy
          ? isRegister
            ? "Creating account…"
            : "Signing in…"
          : isRegister
            ? "Create account"
            : "Sign in"}
      </button>

      {/* The seeded demo login only exists in localStorage demo mode. */}
      {!isRegister && !backendEnabled() && (
        <div className="login-form__demo">
          <span className="login-form__demo-title">Default administrator</span>
          <button type="button" className="login-form__demo-chip" onClick={fillDefaultAdmin}>
            <b>Admin</b>
            {defaultAdmin.email} / {defaultAdmin.password}
          </button>
        </div>
      )}
    </form>
  );
}
