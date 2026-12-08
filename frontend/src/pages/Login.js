import { useState } from "react";
import { Navigate } from "react-router-dom";
import LoginForm from "../components/auth/LoginForm.js";
import { useAuth } from "../context/AuthContext.js";
import { IconLeaf } from "../components/common/icons.js";

export default function Login() {
  const { user } = useAuth();
  const [mode, setMode] = useState("signin");
  /* Already signed in → straight to the (role aware) dashboard. */
  if (user) return <Navigate to="/dashboard" replace />;

  const isRegister = mode === "register";

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-card__brand">
          <span className="brand__mark">
            <IconLeaf size={22} />
          </span>
          <div>
            <b>AgriCore</b>
            <small>Smart Agriculture Management System</small>
          </div>
        </div>

        <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
        <p className="muted">
          {isRegister
            ? "Register to start managing crops, harvests, buyers, tasks and reports."
            : "Sign in to manage crops, harvests, buyers, tasks and reports."}
        </p>

        <LoginForm mode={mode} onModeChange={setMode} />

        <p className="login-card__note">
          U Devs (SMC-Private) Limited · Internship Batch 6 · Hamna Yahya
        </p>
      </div>
    </div>
  );
}
