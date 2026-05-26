import { createBrowserRouter, Navigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout.tsx";
import ProtectedRoute from "../components/ProtectedRoute.tsx";
import LoginForm from "../modules/auth/components/LoginForm.tsx";
import RegisterForm from "../modules/auth/components/RegisterForm.tsx";
import ForgotPasswordForm from "../modules/auth/components/ForgotPasswordForm.tsx";
import VerifyOtpForm from "../modules/auth/components/VerifyOptForm.tsx";
import Dashboard from "../pages/Dashboard.tsx";

export const router = createBrowserRouter(
  [
    {
      path: "/",
      element: (
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      ),
    },
    {
      path: "/auth",
      element: <AuthLayout />,
      children: [
        { path: "login", element: <LoginForm /> },
        { path: "register", element: <RegisterForm /> },
        { path: "forgot-password", element: <ForgotPasswordForm /> },
        { path: "verify-otp", element: <VerifyOtpForm /> },
        { path: "verify", element: <VerifyOtpForm /> },
      ],
    },
    {
      path: "/dashboard",
      element: (
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      ),
    },
    {
      path: "*",
      element: <Navigate to="/auth/login" replace />,
    },
  ]
);
