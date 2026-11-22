import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";

function utcDate(daysAhead = 1) {
  const date = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

export default function Appointment() {
  const { docId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [date, setDate] = useState(utcDate());
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [busy, setBusy] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const minDate = useMemo(() => new Date().toISOString().slice(0, 10), []);

  useEffect(() => {
    api.get(`/doctors/${docId}`)
      .then((response) => setDoctor(response.data.doctor))
      .catch((requestError) => setError(requestError.response?.data?.message || "Could not load this doctor."))
      .finally(() => setBusy(false));
  }, [docId]);

  useEffect(() => {
    if (!docId || !date) return;
    setSelectedSlot("");
    api.get(`/doctors/${docId}/slots`, { params: { date } })
      .then((response) => setSlots(response.data.slots))
      .catch((requestError) => {
        setSlots([]);
        setError(requestError.response?.data?.message || "Could not load appointment slots.");
      });
  }, [docId, date]);

  async function bookAppointment() {
    if (!selectedSlot) return;
    setBooking(true);
    setError("");
    try {
      await api.post("/appointments", { doctorId: docId, slot: selectedSlot });
      navigate("/my-appointments", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not book this appointment. Please choose another slot.");
      if (requestError.response?.status === 409) {
        const response = await api.get(`/doctors/${docId}/slots`, { params: { date } });
        setSlots(response.data.slots);
        setSelectedSlot("");
      }
    } finally {
      setBooking(false);
    }
  }

  if (busy) return <p className="py-16 text-center text-slate-500">Loading doctor details…</p>;
  if (!doctor) return <p role="alert" className="my-12 rounded-xl bg-red-50 p-5 text-red-700">{error || "Doctor not found."}</p>;

  return (
    <section className="mx-auto my-10 max-w-5xl">
      <div className="grid gap-8 md:grid-cols-[1.1fr_0.9fr]">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Doctor profile</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">{doctor.name}</h1>
          <p className="mt-1 text-slate-600">{doctor.speciality} · {doctor.degree} · {doctor.experienceYears} years experience</p>
          <p className="mt-5 leading-7 text-slate-600">{doctor.about || "This doctor focuses on patient-centred care and clear communication."}</p>
          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5">
            <div><dt className="text-xs uppercase tracking-wide text-slate-400">Consultation fee</dt><dd className="mt-1 font-semibold text-slate-900">${doctor.fees}</dd></div>
            <div><dt className="text-xs uppercase tracking-wide text-slate-400">Location</dt><dd className="mt-1 font-semibold text-slate-900">{doctor.address?.city || doctor.address?.line1 || "Location not listed"}</dd></div>
          </dl>
          <p className="mt-5 text-xs text-slate-400">Appointment slots are shown in UTC. Your device may display the selected time in its local timezone.</p>
        </article>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-semibold text-slate-900">Choose a time</h2>
          <label className="mt-5 block text-sm font-medium text-slate-700">
            Appointment date
            <input type="date" min={minDate} value={date} onChange={(event) => setDate(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3" />
          </label>
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {slots.map((slot) => (
              <button key={slot} onClick={() => setSelectedSlot(slot)} className={`rounded-lg border px-3 py-2 text-sm ${selectedSlot === slot ? "border-blue-700 bg-blue-700 text-white" : "border-slate-200 text-slate-700 hover:border-blue-400"}`}>
                {new Date(slot).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone })}
              </button>
            ))}
          </div>
          {slots.length === 0 && <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No future slots are available on this date. Try another date.</p>}
          {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button onClick={bookAppointment} disabled={!selectedSlot || booking} className="mt-6 w-full rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50">
            {booking ? "Booking…" : "Confirm appointment"}
          </button>
        </div>
      </div>
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-slate-900">Patient reviews</h2>
        {doctor.reviewCount > 0 ? <p className="mt-2 text-amber-700">★ {doctor.rating.toFixed(1)} average · {doctor.reviewCount} verified reviews</p> : <p className="mt-2 text-slate-500">No approved reviews yet.</p>}
      </section>
    </section>
  );
}
