import { Navigate, Outlet } from "react-router-dom";
import { useProfile } from "../context/ProfileContext";

export default function RequireProfile() {
  const { isComplete } = useProfile();
  if (!isComplete) {
    return <Navigate to="/onboarding" replace />;
  }
  return <Outlet />;
}
