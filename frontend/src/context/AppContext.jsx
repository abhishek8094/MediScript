import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { api } from "../lib/api";

export const AppContext = createContext(null);

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppContextProvider");
  return context;
}

export default function AppContextProvider({ children }) {
  const [user, setUser] = useState(null);
  const [doctorId, setDoctorId] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [doctors, setDoctors] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [socket, setSocket] = useState(null);

  const refreshDoctors = useCallback(async () => {
    const response = await api.get("/doctors", { params: { limit: 50 } });
    setDoctors(response.data.doctors);
    return response.data.doctors;
  }, []);

  const refreshNotifications = useCallback(async () => {
    const response = await api.get("/notifications");
    setNotifications(response.data.notifications);
    setUnreadCount(response.data.unreadCount);
  }, []);

  const refreshUser = useCallback(async () => {
    const response = await api.get("/auth/me");
    setUser(response.data.user);
    setDoctorId(response.data.doctorId);
    return response.data.user;
  }, []);

  const login = useCallback(async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    setUser(response.data.user);
    const current = await api.get("/auth/me");
    setDoctorId(current.data.doctorId);
    return response.data.user;
  }, []);

  const register = useCallback(async (details) => {
    const response = await api.post("/auth/register", details);
    setUser(response.data.user);
    setDoctorId(null);
    return response.data.user;
  }, []);

  const logout = useCallback(async () => {
    await api.post("/auth/logout");
    setUser(null);
    setDoctorId(null);
    setNotifications([]);
    setUnreadCount(0);
  }, []);

  const markNotificationRead = useCallback(async (id) => {
    const response = await api.patch(`/notifications/${id}/read`);
    setNotifications((current) => current.map((item) => item._id === id ? response.data.notification : item));
    setUnreadCount((current) => Math.max(0, current - 1));
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    await api.patch("/notifications/read-all");
    setNotifications((current) => current.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })));
    setUnreadCount(0);
  }, []);

  useEffect(() => {
    Promise.all([refreshUser().catch((error) => {
      if (error.response?.status !== 401) console.error("Could not restore the session", error.message);
    }), refreshDoctors().catch((error) => {
      console.error("Could not load doctors", error.message);
    })]).finally(() => setAuthLoading(false));
  }, [refreshDoctors, refreshUser]);

  useEffect(() => {
    if (!user) return undefined;
    refreshNotifications().catch((error) => console.error("Could not load notifications", error.message));
    const connection = io({ withCredentials: true });
    connection.on("notification:new", (notification) => {
      setNotifications((current) => [notification, ...current.filter((item) => item._id !== notification._id)].slice(0, 50));
      setUnreadCount((current) => current + 1);
    });
    setSocket(connection);
    return () => {
      connection.disconnect();
      setSocket(null);
    };
  }, [user, refreshNotifications]);

  const value = useMemo(() => ({
    api,
    user,
    doctorId,
    authLoading,
    doctors,
    refreshDoctors,
    login,
    register,
    logout,
    refreshUser,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    socket,
  }), [
    user, doctorId, authLoading, doctors, refreshDoctors, login, register, logout,
    refreshUser, notifications, unreadCount, markNotificationRead,
    markAllNotificationsRead, socket,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
