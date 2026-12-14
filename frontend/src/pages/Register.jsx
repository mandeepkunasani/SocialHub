import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { SITE } from "../config";
import logo from "../logo.svg";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "" });
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (k) => (e) =>
    setForm({ ...form, [k]: k === "username" ? e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, "") : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return setError("Password must be at least 6 characters.");
    setBusy(true);
    setError("");
    try {
      await register(form);
      navigate("/", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth">
      <form className="card auth-card" onSubmit={submit}>
        <img src={logo} alt="" width="52" height="52" className="auth-logo" />
        <h1>Create your account</h1>
        <p className="muted">It's free and takes less than a minute.</p>

        {error && <div className="alert">{error}</div>}

        <label>
          Full name
          <input autoFocus value={form.name} maxLength={60} onChange={set("name")} placeholder="e.g. Priya Kumar" />
        </label>
        <label>
          Username
          <div className="prefix-input">
            <span>@</span>
            <input required minLength={3} maxLength={24} value={form.username} onChange={set("username")} placeholder="priya_k" />
          </div>
        </label>
        <label>
          Email
          <input required type="email" autoComplete="email" value={form.email} onChange={set("email")} />
        </label>
        <label>
          Password
          <input required type="password" autoComplete="new-password" minLength={6} value={form.password} onChange={set("password")} placeholder="At least 6 characters" />
        </label>

        <label className="check">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <span>
            I agree to the <Link to="/legal#terms">Terms</Link> and <Link to="/legal#privacy">Privacy Policy</Link>
          </span>
        </label>

        <button className="btn btn-primary btn-block" disabled={busy || !agree}>
          {busy ? "Creating account…" : "Sign up"}
        </button>

        <p className="auth-switch">
          Already on {SITE.name}? <Link to="/login">Log in</Link>
        </p>
      </form>
    </main>
  );
}
