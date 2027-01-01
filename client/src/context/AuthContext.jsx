import { createContext, useContext, useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

const AuthContext = createContext();

const readSavedUser = () => {
  try {
    return localStorage.getItem("token")
      ? JSON.parse(localStorage.getItem("user"))
      : null;
  } catch {
    return null;
  }
};
const saveUser = (user) => localStorage.setItem("user", JSON.stringify(user));

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readSavedUser);

  // The name or role may have changed since the last visit
  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    axiosClient
      .get("/auth/profile")
      .then(({ data }) => {
        setUser(data);
        saveUser(data);
      })
      .catch(() => {}); // Offline: keep showing what we know
  }, []);

  const login = (userData, token) => {
    setUser(userData);
    saveUser(userData);
    localStorage.setItem("token", token);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
