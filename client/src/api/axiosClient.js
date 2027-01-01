import axios from "axios";

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});

// Automatically inject JWT token into request headers
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// The session ended, or the password was changed on another device
axiosClient.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && error.config?.headers.Authorization) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.assign("/login");
  }
  return Promise.reject(error);
});

export default axiosClient;
