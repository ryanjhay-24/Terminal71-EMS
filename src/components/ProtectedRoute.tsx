import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/auth.store";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/auth/login" replace />;
  }

  if (user.accountStatus === "PENDING_VERIFICATION") {
    return <Navigate to="/auth/verify-otp" replace />;
  }

  return <>{children}</>;
}
