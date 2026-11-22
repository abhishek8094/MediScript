import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";

export default function NotificationCenter() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Notifications | MediScript";
  }, []);

  async function markRead(id) {
    setError("");
    try {
      await markNotificationRead(id);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update this notification.");
    }
  }

  async function markAllRead() {
    setError("");
    try {
      await markAllNotificationsRead();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update notifications.");
    }
  }

  return (
    <section className="mx-auto my-10 max-w-3xl">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Your updates</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-900">Notifications</h1>
        </div>
        <button onClick={markAllRead} className="text-sm font-medium text-blue-700 hover:underline">Mark all as read</button>
      </div>
      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      {notifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">You are all caught up.</div>
      ) : (
        <ul className="space-y-3">
          {notifications.map((item) => (
            <li key={item._id} className={`rounded-xl border p-4 ${item.readAt ? "border-slate-200 bg-white" : "border-blue-200 bg-blue-50/60"}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-1 text-sm text-slate-600">{item.message}</p>
                  <p className="mt-2 text-xs text-slate-400">{new Date(item.createdAt).toLocaleString()}</p>
                </div>
                {!item.readAt && <button onClick={() => markRead(item._id)} className="shrink-0 text-sm font-medium text-blue-700 hover:underline">Mark read</button>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
