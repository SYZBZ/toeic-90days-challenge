import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { user, loading, canUseBasicMode } = useAuth();

  if (loading) {
    return <div className="center-screen">載入帳號中…</div>;
  }

  if (!user && !canUseBasicMode) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
