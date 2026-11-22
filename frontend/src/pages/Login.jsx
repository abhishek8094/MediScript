import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function Login() {
  const { login, register } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const currentUser = mode === "login"
        ? await login({ email: form.email, password: form.password })
        : await register(form);
      const destination = currentUser.role === "admin" ? "/admin" : currentUser.role === "doctor" ? "/doctor/dashboard" : location.state?.from || "/";
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.errors?.[0]?.message || requestError.response?.data?.message || "Could not sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto my-12 max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
      <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">MediScript account</p>
      <h1 className="mt-2 text-3xl font-semibold text-slate-900">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      <p className="mt-2 text-sm text-slate-500">Patient accounts are for booking and managing appointments.</p>
      {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <form onSubmit={submit} className="mt-6 space-y-4">
        {mode === "register" && (
          <label className="block text-sm font-medium text-slate-700">
            Full name
            <input required minLength={2} maxLength={100} name="name" value={form.name} onChange={update} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" autoComplete="name" />
          </label>
        )}
        <label className="block text-sm font-medium text-slate-700">
          Email
          <input required type="email" name="email" value={form.email} onChange={update} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" autoComplete="email" />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Password
          <input required minLength={mode === "register" ? 10 : 1} type="password" name="password" value={form.password} onChange={update} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" autoComplete={mode === "login" ? "current-password" : "new-password"} />
          {mode === "register" && <span className="mt-1 block text-xs text-slate-500">Use at least 10 characters.</span>}
        </label>
        <button disabled={busy} className="w-full rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60">
          {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-600">
        {mode === "login" ? "New to MediScript?" : "Already have an account?"}{" "}
        <button onClick={() => { setError(""); setMode(mode === "login" ? "register" : "login"); }} className="font-semibold text-blue-700 hover:underline">
          {mode === "login" ? "Create an account" : "Sign in"}
        </button>
      </p>
      <p className="mt-6 text-center text-xs text-slate-400"><Link to="/" className="hover:text-slate-600">Return to home</Link></p>
    </section>
  );
}
