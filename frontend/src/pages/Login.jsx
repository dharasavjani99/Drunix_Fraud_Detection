import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthShell from "../components/AuthShell";
import { ErrorBox } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";

const DEMOS = [
  { label: "Demo admin", email: "admin@drunix.test", password: "Admin@12345" },
  { label: "Demo user", email: "user1@drunix.test", password: "User@12345" },
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(form.email, form.password);
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Unable to sign in."));
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Sign in"
      subtitle="Use your account to continue."
      footer={<>No account? <Link className="font-semibold text-brand" to="/register">Create one</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        {error && <ErrorBox message={error} />}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required autoComplete="email" className="input" value={form.email} onChange={set("email")} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" required autoComplete="current-password" className="input" value={form.password} onChange={set("password")} />
        </div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
      </form>
      <div className="mt-5 flex gap-2">
        {DEMOS.map((d) => (
          <button key={d.label} type="button" className="btn-ghost flex-1 text-xs" onClick={() => setForm({ email: d.email, password: d.password })}>
            {d.label}
          </button>
        ))}
      </div>
    </AuthShell>
  );
}
