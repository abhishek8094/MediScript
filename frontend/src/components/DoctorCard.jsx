import { doctors as sampleDoctors } from "../assets/assets";

export default function DoctorCard({ doctor, onClick }) {
  const sample = sampleDoctors.find((item) => item.name === doctor.name);
  const image = doctor.imageUrl || sample?.image;
  return (
    <button
      type="button"
      onClick={onClick}
      className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      {image ? (
        <img src={image} alt={doctor.name} className="h-52 w-full bg-blue-50 object-cover" />
      ) : (
        <div className="flex h-52 items-center justify-center bg-gradient-to-br from-blue-100 to-teal-50 text-5xl font-semibold text-blue-700">
          {doctor.name?.replace(/^Dr\.\s*/i, "").slice(0, 1)}
        </div>
      )}
      <div className="p-4">
        <p className="mb-1 flex items-center gap-2 text-sm text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> Available for appointments
        </p>
        <h3 className="font-semibold text-slate-900">{doctor.name}</h3>
        <p className="mt-1 text-sm text-slate-500">{doctor.speciality}</p>
        <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
          <span>{doctor.experienceYears ?? 0} years experience</span>
          <span>{doctor.fees ? `$${doctor.fees}` : "Fee not listed"}</span>
        </div>
        {doctor.rating && <p className="mt-2 text-sm text-amber-700">★ {doctor.rating.toFixed(1)} ({doctor.reviewCount} reviews)</p>}
      </div>
    </button>
  );
}
