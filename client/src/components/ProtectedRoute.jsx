import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { isStaff } from "../utils/roles";

export default function ProtectedRoute({ staffOnly = false }) {
  const { user } = useAuth();
  const { pathname } = useLocation();

  // Remember the page so sign-in can bring the visitor back to it
  if (!user) return <Navigate to="/login" replace state={{ from: pathname }} />;
  if (staffOnly && !isStaff(user)) return <Navigate to="/" replace />;

  return <Outlet />;
}
