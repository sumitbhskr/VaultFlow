/**
 * ──────────────────────────────────────────
 *  AUTH CONTEXT  —  context/AuthContext.jsx
 *  Global authentication state
 *  Provides: user, login, logout, isLoggedIn
 * ──────────────────────────────────────────
 */
import { createContext, useContext, useState, useCallback } from "react";
import { authAPI } from "../services/api";
import toast from "react-hot-toast";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ledger_user")) || null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  /* ── LOGIN ── */
  const login = useCallback(async (credentials) => {
    setLoading(true);
    try {
      const { data } = await authAPI.login(credentials);
      localStorage.setItem("ledger_token", data.token);
      localStorage.setItem("ledger_user", JSON.stringify(data.user));
      setUser(data.user);
      toast.success(`Welcome back, ${data.user.name}! 👋`);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || "Login failed";
      toast.error(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  /* ── REGISTER ── */
  const register = useCallback(async (credentials) => {
    setLoading(true);
    try {
      const { data } = await authAPI.register(credentials);
      localStorage.setItem("ledger_token", data.token);
      localStorage.setItem("ledger_user", JSON.stringify(data.user));
      setUser(data.user);
      toast.success(`Account created! Welcome, ${data.user.name}! 🎉`);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || "Registration failed";
      toast.error(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  /* ── LOGOUT ── */
  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } catch {}
    localStorage.removeItem("ledger_token");
    localStorage.removeItem("ledger_user");
    setUser(null);
    toast.success("Signed out successfully");
  }, []);

  const isLoggedIn = !!user;

  return (
    <AuthContext.Provider
      value={{ user, loading, isLoggedIn, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* ── Custom hook ── */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
