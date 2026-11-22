import { useState } from "react";
import { useApp } from "../context/AppContext";
import { api } from "../lib/api";

export default function MyProfile() {
  const { user, refreshUser } = useApp();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || "", address: user.address || "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      await api.patch("/auth/profile", form);
      await refreshUser();
      setMessage("Your profile has been updated.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save your profile.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto my-12 max-w-2xl rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
      <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Account settings</p>
      <h1 className="mt-2 text-3xl font-semibold text-slate-900">My profile</h1>
      <p className="mt-2 text-sm text-slate-500">Account email: {user.email}</p>
      {message && <p role="status" className="mt-5 rounded-lg bg-emerald-50 p-3 text-emerald-800">{message}</p>}
      {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm font-medium text-slate-700">Full name
          <input required minLength={2} maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3" />
        </label>
        <label className="block text-sm font-medium text-slate-700">Phone (optional)
          <input maxLength={30} autoComplete="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3" />
        </label>
        <label className="block text-sm font-medium text-slate-700">Address (optional)
          <textarea maxLength={300} rows={3} value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3" />
        </label>
        <button disabled={busy} className="rounded-xl bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-60">{busy ? "Saving…" : "Save profile"}</button>
      </form>
    </section>
  );
}
