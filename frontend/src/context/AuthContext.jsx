import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("sh_token")));

  const logout = useCallback(() => {
    localStorage.removeItem("sh_token");
    setUser(null);
  }, []);

  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener("sh:logout", onLogout);
    if (localStorage.getItem("sh_token")) {
      api
        .get("/auth/me")
        .then(({ data }) => setUser(data.user))
        .catch(() => logout())
        .finally(() => setLoading(false));
    }
    return () => window.removeEventListener("sh:logout", onLogout);
  }, [logout]);

  const startSession = ({ token, user }) => {
    localStorage.setItem("sh_token", token);
    setUser(user);
  };

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    startSession(data);
  };

  const register = async (form) => {
    const { data } = await api.post("/auth/register", form);
    startSession(data);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
