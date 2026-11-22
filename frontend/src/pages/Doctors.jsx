import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DoctorCard from "../components/DoctorCard";
import { api } from "../lib/api";

const specialities = [
  "General physician",
  "Gynecologist",
  "Dermatologist",
  "Pediatricians",
  "Neurologist",
  "Gastroenterologist",
];

export default function Doctors() {
  const navigate = useNavigate();
  const { speciality } = useParams();
  const [filters, setFilters] = useState({ q: "", city: "", minFee: "", maxFee: "" });
  const [doctors, setDoctors] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  async function search(event) {
    event?.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await api.get("/doctors", {
        params: {
          ...(speciality ? { speciality } : {}),
          ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== "")),
          limit: 50,
        },
      });
      setDoctors(response.data.doctors);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load doctors. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { search(); }, [speciality]);

  return (
    <section className="my-10">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Find care</p>
        <h1 className="mt-1 text-3xl font-semibold text-slate-900">Doctors you can book</h1>
        <p className="mt-2 text-slate-600">Search by name, speciality, city, or consultation fee.</p>
      </header>
      <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4">
          <h2 className="mb-3 font-semibold text-slate-900">Specialities</h2>
          <button onClick={() => navigate("/doctors")} className={`mb-1 block w-full rounded-lg px-3 py-2 text-left text-sm ${!speciality ? "bg-blue-50 font-semibold text-blue-800" : "text-slate-600 hover:bg-slate-50"}`}>All doctors</button>
          {specialities.map((item) => (
            <button key={item} onClick={() => navigate(`/doctors/${encodeURIComponent(item)}`)} className={`mb-1 block w-full rounded-lg px-3 py-2 text-left text-sm ${speciality === item ? "bg-blue-50 font-semibold text-blue-800" : "text-slate-600 hover:bg-slate-50"}`}>
              {item}
            </button>
          ))}
        </aside>
        <div>
          <form onSubmit={search} className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
            <input aria-label="Search doctors" placeholder="Doctor or speciality" value={filters.q} onChange={(event) => setFilters({ ...filters, q: event.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input aria-label="City" placeholder="City" value={filters.city} onChange={(event) => setFilters({ ...filters, city: event.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input aria-label="Minimum fee" type="number" min="0" placeholder="Min fee" value={filters.minFee} onChange={(event) => setFilters({ ...filters, minFee: event.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input aria-label="Maximum fee" type="number" min="0" placeholder="Max fee" value={filters.maxFee} onChange={(event) => setFilters({ ...filters, maxFee: event.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">Search</button>
          </form>
          {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
          {busy ? <p className="py-12 text-center text-slate-500">Finding doctors…</p> : doctors.length ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {doctors.map((doctor) => <DoctorCard key={doctor._id} doctor={doctor} onClick={() => navigate(`/appointment/${doctor._id}`)} />)}
            </div>
          ) : <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">No doctors match those filters. Try another speciality or city.</div>}
        </div>
      </div>
    </section>
  );
}
