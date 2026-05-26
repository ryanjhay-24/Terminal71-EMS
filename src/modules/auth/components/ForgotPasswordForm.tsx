import { useState } from "react";
import { Link } from "react-router-dom";
import { authService } from "../auth.service";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await authService.forgotPassword(email);
      setSuccess(true);
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: string }).message)
          : "Could not send reset email.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center md:text-left">
        <h2 className="text-2xl font-bold tracking-tight text-white">Recover Access</h2>
        <p className="text-sm text-zinc-400">We will send a password reset link to your email.</p>
      </div>

      {error && (
        <div className="flex items-start gap-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>Reset instructions sent. Check your inbox.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400" htmlFor="email">
            Corporate Email
          </label>
          <input
            id="email"
            type="email"
            required
            disabled={isLoading || success}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading || success}
          className="w-full flex items-center justify-center py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold text-sm"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Reset Link"}
        </button>
      </form>

      <div className="text-center text-sm text-zinc-500">
        <Link to="/auth/login" className="text-emerald-400 hover:underline font-medium">
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
