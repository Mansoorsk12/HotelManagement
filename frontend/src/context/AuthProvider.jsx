import { useState } from "react";
import { AuthContext } from "./authContext";
import { loginRequest, registerRequest } from "../services/authService";

const STORAGE_KEY = "hotel_auth";

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser);

  const saveUser = (data) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setUser(data);
  };

  const login = async (email, password) => {
    const res = await loginRequest({ email, password });
    saveUser(res.data);
  };

  const register = async (form) => {
    const res = await registerRequest(form);
    saveUser(res.data);
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}