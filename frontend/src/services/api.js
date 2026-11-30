import axios from "axios";

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api`,
});

// Add the login token to every request
api.interceptors.request.use((config) => {
  try {
    const stored = JSON.parse(localStorage.getItem("hotel_auth"));
    if (stored?.token) {
      config.headers.Authorization = `Bearer ${stored.token}`;
    }
  } catch {
    // ignore bad stored data
  }
  return config;
});

// If the token is rejected, log out and go to the login page
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith("/auth");
    const hadToken = !!localStorage.getItem("hotel_auth");
    if (error.response?.status === 401 && hadToken && !isAuthCall) {
      localStorage.removeItem("hotel_auth");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;