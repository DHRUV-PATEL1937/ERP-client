import React, { createContext, useContext, useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { api, setToken } from "../lib/api";
import { ErrorState, Loading } from "../components/ui";
const sessionKey = "harvest-staff-session";
const Auth = createContext(null);
const Toast = createContext(null);
export const useAuth = () => useContext(Auth);
export const useToast = () => useContext(Toast);
const client = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 15000 } },
});
export function Providers({ children }) {
  const [session, setSession] = useState(null);
  const [toast, setToast] = useState("");
  const [restoring, setRestoring] = useState(() => Boolean(localStorage.getItem(sessionKey)));
  const [restoreError, setRestoreError] = useState(null);
  const restore = async () => {
    const token = localStorage.getItem(sessionKey);
    if (!token) {
      setRestoring(false);
      return;
    }
    setRestoring(true);
    setRestoreError(null);
    setToken(token);
    try {
      const { data } = await api("/auth/me");
      setSession({ ...data, token });
    } catch (error) {
      if (localStorage.getItem(sessionKey)) setRestoreError(error);
    } finally {
      setRestoring(false);
    }
  };
  useEffect(() => {
    const expired = () => {
      localStorage.removeItem(sessionKey);
      setToken(null);
      setSession(null);
      setRestoreError(null);
      client.clear();
    };
    window.addEventListener("session-expired", expired);
    void restore();
    return () => window.removeEventListener("session-expired", expired);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 5000);
    return () => clearTimeout(timer);
  }, [toast]);
  const login = async (values) => {
    const { data } = await api("/auth/login", { method: "POST", body: values });
    setToken(data.token);
    localStorage.setItem(sessionKey, data.token);
    setSession(data);
  };
  const logout = async () => {
    try {
      await api("/auth/logout", { method: "POST" });
    } finally {
      localStorage.removeItem(sessionKey);
      setToken(null);
      setSession(null);
      client.clear();
    }
  };
  return (
    <QueryClientProvider client={client}>
      <Auth.Provider value={{ session, login, logout, setSession }}>
        <Toast.Provider value={setToast}>
          {restoring ? <Loading /> : restoreError ? <ErrorState error={restoreError} retry={restore} /> : children}
          {toast && (
            <div className="toast" role="status">
              {toast}
              <button
                aria-label="Dismiss notification"
                onClick={() => setToast("")}
              >
                ×
              </button>
            </div>
          )}
        </Toast.Provider>
      </Auth.Provider>
    </QueryClientProvider>
  );
}
