import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../auth.service";
import { useAuthStore } from "../../../store/auth.store";
import { AlertCircle, Loader2, ShieldCheck } from "lucide-react";

export default function VerifyOtpForm() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // If the user session is missing in local state, avoid redirect loops and show a recoverable UI.
  if (!user?.email) {
    return (
      <div className="space-y-6">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex p-2 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 mb-1">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Verification unavailable</h2>
          <p className="text-sm text-zinc-400">
            Please sign in again to verify your account.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/auth/login")}
          className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold text-sm"
        >
          Go to login
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (otp.length !== 6 || Number.isNaN(Number(otp))) {
      setError("Verification code must be 6 digits.");
      return;
    }

    setIsLoading(true);

    try {
      if (user?.email) {
        await authService.verifyEmailOtp(user.email, otp);
        setSuccess("Verified. Redirecting home...");
        setTimeout(() => navigate("/"), 1500);
      }
    } catch (err: unknown) {
      const axErr = err as { response?: { data?: { error?: string } }; message?: string };
      const message =
        axErr?.response?.data?.error ??
        axErr?.message ??
        "Invalid verification code.";
      setError(String(message));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center md:text-left">
        <div className="inline-flex p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-1">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-white">Verify Email</h2>
        <p className="text-sm text-zinc-400">
          Enter the 6-digit code for{" "}
          <span className="text-emerald-400 font-mono text-xs">{user?.email}</span>
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
          <ShieldCheck className="h-5 w-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400" htmlFor="otp">
            6-Digit Code
          </label>
          <input
            id="otp"
            type="text"
            maxLength={6}
            required
            disabled={isLoading || !!success}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            placeholder="000000"
            className="w-full tracking-[0.5em] text-center font-mono text-xl px-3 py-3 rounded-lg bg-zinc-900 border border-zinc-800 text-emerald-400"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading || !!success}
          className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold text-sm"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : "Verify"}
        </button>
      </form>

      <div className="text-center text-sm text-zinc-500">
        <button
          type="button"
          onClick={() => authService.logout()}
          className="text-red-400 hover:underline bg-transparent border-none cursor-pointer"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
