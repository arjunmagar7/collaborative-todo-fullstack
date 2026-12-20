import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (token) return <Navigate to="/" replace />;
  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try { await register(form); navigate("/", { replace: true }); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><section className="auth-card">
    <div className="brand-mark">✓</div><p className="eyebrow">TASKFLOW WORKSPACE</p>
    <h1>Create your account</h1><p className="muted">Keep your work clear and organized.</p>
    {error && <div className="notice error" role="alert">{error}</div>}
    <form onSubmit={submit} className="form-stack">
      <label>Full name<input required minLength="2" maxLength="60" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your name" /></label>
      <label>Email address<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com" /></label>
      <label>Password<input type="password" required minLength="8" maxLength="72" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 8 characters" /></label>
      <button className="primary" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
    </form>
    <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
  </section></main>;
}
