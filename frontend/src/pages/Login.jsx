import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (token) return <Navigate to="/" replace />;
  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try { await login(form); navigate("/", { replace: true }); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><section className="auth-card">
    <div className="brand-mark">✓</div><p className="eyebrow">TASKFLOW WORKSPACE</p>
    <h1>Welcome back</h1><p className="muted">Sign in to continue to your tasks.</p>
    {error && <div className="notice error" role="alert">{error}</div>}
    <form onSubmit={submit} className="form-stack">
      <label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com" /></label>
      <label>Password<input type="password" autoComplete="current-password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Your password" /></label>
      <button className="primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    </form>
    <p className="auth-switch">New here? <Link to="/register">Create an account</Link></p>
  </section></main>;
}
