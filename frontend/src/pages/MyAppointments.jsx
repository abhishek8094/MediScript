import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [reviewForms, setReviewForms] = useState({});
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const response = await api.get("/appointments/me");
      setAppointments(response.data.appointments);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load your appointments.");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function cancel(id) {
    setError("");
    setNotice("");
    try {
      await api.patch(`/appointments/${id}/cancel`, {});
      setNotice("Appointment cancelled.");
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not cancel this appointment.");
    }
  }

  async function submitReview(event, appointment) {
    event.preventDefault();
    const form = reviewForms[appointment._id] || { rating: "5", comment: "" };
    setError("");
    setNotice("");
    try {
      await api.post(`/doctors/${appointment.doctor._id}/reviews`, {
        rating: Number(form.rating),
        comment: form.comment,
      });
      setNotice("Thanks. Your review was sent for moderation.");
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not submit your review.");
    }
  }

  return (
    <section className="my-10">
      <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Your care</p>
      <h1 className="mt-1 text-3xl font-semibold text-slate-900">My appointments</h1>
      {notice && <p role="status" className="mt-5 rounded-lg bg-emerald-50 p-3 text-emerald-800">{notice}</p>}
      {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      {busy ? <p className="py-12 text-center text-slate-500">Loading appointments…</p> : appointments.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">You have no appointments yet.</div>
      ) : (
        <div className="mt-6 space-y-4">
          {appointments.map((appointment) => {
            const doctor = appointment.doctor;
            const form = reviewForms[appointment._id] || { rating: "5", comment: "" };
            return (
              <article key={appointment._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">{doctor?.name || "Doctor"}</h2>
                    <p className="mt-1 text-sm text-slate-500">{doctor?.speciality}</p>
                    <p className="mt-3 text-sm text-slate-700">{new Date(appointment.slot).toLocaleString()}</p>
                    <p className="mt-1 text-xs text-slate-400">Appointment status: {appointment.status}</p>
                  </div>
                  {["booked", "confirmed"].includes(appointment.status) && (
                    <button onClick={() => cancel(appointment._id)} className="h-fit rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50">Cancel appointment</button>
                  )}
                </div>
                {appointment.status === "completed" && doctor && (
                  <form onSubmit={(event) => submitReview(event, appointment)} className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-[140px_1fr_auto]">
                    <label className="text-sm text-slate-600">Rating
                      <select value={form.rating} onChange={(event) => setReviewForms({ ...reviewForms, [appointment._id]: { ...form, rating: event.target.value } })} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2">
                        {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} star{rating > 1 ? "s" : ""}</option>)}
                      </select>
                    </label>
                    <label className="text-sm text-slate-600">Review (optional)
                      <input maxLength={1000} value={form.comment} onChange={(event) => setReviewForms({ ...reviewForms, [appointment._id]: { ...form, comment: event.target.value } })} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" />
                    </label>
                    <button className="self-end rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">Submit review</button>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
