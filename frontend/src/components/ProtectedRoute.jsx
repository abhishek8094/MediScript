import { Navigate, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function ProtectedRoute({ children, roles }) {
  const { user, authLoading } = useApp();
  const location = useLocation();

  if (authLoading) return <p className="py-16 text-center text-slate-600">Loading your session…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}
