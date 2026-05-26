import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/auth.store";
import { Terminal } from "lucide-react";

export default function AuthLayout() {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();
  const onVerifyOtp =
    location.pathname.endsWith("/verify-otp") ||
    location.pathname.endsWith("/verify");

  // Route Guard: If user is logged in and fully active, skip auth forms entirely
  if (isAuthenticated && user?.accountStatus === "ACTIVE") {
    return <Navigate to="/" replace />;
  }

  // Pending users must verify — but don't redirect if already on the verify page (avoids infinite loop)
  if (
    isAuthenticated &&
    user?.accountStatus === "PENDING_VERIFICATION" &&
    !onVerifyOtp
  ) {
    return <Navigate to="/auth/verify-otp" replace />;
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-background text-foreground">
      {/* Left side: Terminal71 Branding Showcase (Hidden on Mobile) */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-zinc-950 text-zinc-100 border-r border-zinc-800 relative overflow-hidden">
        {/* Background Decorative Grid Pattern */}
        <div className="absolute inset-0 opacity-5 pointer-events-none bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]" />
        
        {/* Top Header Identity */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-emerald-400 shadow-md">
            <Terminal className="h-6 w-6 stroke-[1.5]" />
          </div>
          <div>
            <span className="font-mono text-lg font-bold tracking-wider uppercase text-white">
              Terminal<span className="text-emerald-400">71</span>
            </span>
            <p className="text-xs text-zinc-500 font-mono">v1.0.0-alpha</p>
          </div>
        </div>

        {/* Center Gamified Pitch Card */}
        <div className="my-auto max-w-md space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-xs">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Internal Management Ecosystem
          </div>
          <h1 className="text-4xl font-extrabold font-sans tracking-tight text-white leading-tight">
            Perform duties. <br />
            Earn Stars. <br />
            Rank up.
          </h1>
          <p className="text-zinc-400 font-normal leading-relaxed text-sm">
            Welcome to the flagship operations workspace. Track daily attendance milestones, 
            maintain active deployment streaks, and scale through team operational hierarchies seamlessly.
          </p>
        </div>

        {/* Bottom Status / Copyright Footer */}
        <div className="flex items-center justify-between border-t border-zinc-800 pt-6 relative z-10 font-mono text-xs text-zinc-500">
          <span>&copy; {new Date().getFullYear()} Terminal71 Systems</span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
            Secure Node Online
          </span>
        </div>
      </div>

      {/* Right side: Dynamic Form Mount Target */}
      <div className="flex flex-col justify-center items-center px-6 py-12 md:px-12 bg-zinc-900/20 dark:bg-zinc-950/40">
        <div className="w-full max-w-md space-y-8 bg-card p-8 rounded-2xl border border-border shadow-xl backdrop-blur-sm">
          {/* Logo variant visible exclusively on small viewports */}
          <div className="flex lg:hidden items-center gap-2 justify-center mb-6">
            <Terminal className="h-5 w-5 text-emerald-500" />
            <span className="font-mono text-md font-bold tracking-wider uppercase">
              Terminal<span className="text-emerald-400">71</span>
            </span>
          </div>
          
          {/* Internal sub-view context (Login, Register, OTP forms render here) */}
          <Outlet />
        </div>
      </div>

    </div>
  );
}