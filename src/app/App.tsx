import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout.tsx";
import LoginForm from "../modules/auth/components/LoginForm.tsx";
import RegisterForm from "../modules/auth/components/RegisterForm.tsx";
import ForgotPasswordForm from "../modules/auth/components/ForgotPasswordForm.tsx";
import VerifyOtpForm from "../modules/auth/components/VerifyOptForm.tsx";

// Placeholder Dashboard component until you build Phase 3
const DummyDashboard = () => (
  <div className="p-8 text-white font-mono">
    <h1 className="text-2xl font-bold text-emerald-400">Node Sync Complete</h1>
    <p className="text-zinc-400 mt-2">Welcome to the core management terminal.</p>
  </div>
);

export default function App() {
  return (
    <Router>
      <Routes>
        {/* 1. Catch-all Root Redirect */}
        <Route path="/" element={<Navigate to="/auth/login" replace />} />

        {/* 2. Authentication Routing Hub */}
        <Route path="/auth" element={<AuthLayout />}>
          <Route path="login" element={<LoginForm />} />
          <Route path="register" element={<RegisterForm />} />
          <Route path="forgot-password" element={<ForgotPasswordForm />} />
          <Route path="verify-otp" element={<VerifyOtpForm />} />
        </Route>

        {/* 3. Protected Operational Space (Placeholder) */}
        <Route path="/dashboard" element={<DummyDashboard />} />

        {/* 4. Fallback 404 Redirect */}
        <Route path="*" element={<Navigate to="/auth/login" replace />} />
      </Routes>
    </Router>
  );
}