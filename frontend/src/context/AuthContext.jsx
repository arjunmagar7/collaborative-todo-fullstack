
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { apiRequest } from "../api";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const authenticate = useCallback(async (path, values) => {
    const result = await apiRequest(path, { method: "POST", body: JSON.stringify(values) });
    setToken(result.token);
    setUser(result.user);
  }, []);
  const login = useCallback((values) => authenticate("/auth/login", values), [authenticate]);
  const register = useCallback((values) => authenticate("/auth/register", values), [authenticate]);
  const logout = useCallback(() => { setToken(null); setUser(null); }, []);
  const value = useMemo(() => ({ token, user, login, register, logout }), [token, user, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
