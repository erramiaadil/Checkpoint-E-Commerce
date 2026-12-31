import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "./Loader";

export default function ProtectedRoute({ adminOnly = false }) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();

  if (loading) return <Loader />;
  // Remember the page so sign-in can bring the visitor back to it
  if (!user) return <Navigate to="/login" replace state={{ from: pathname }} />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/" replace />;

  return <Outlet />;
}
