import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../auth.service";
import { AlertCircle, Loader2 } from "lucide-react";

export default function LoginForm() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const user = await authService.login(email, password);
      if (user.accountStatus === "PENDING_VERIFICATION") {
        navigate("/auth/verify-otp");
      } else {
        navigate("/");
      }
    } catch (err: unknown) {
      const axErr = err as any;
      const message =
        axErr?.response?.data?.error ??
        axErr?.message ??
        "Login failed. Check your credentials.";
      setError(String(message));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center md:text-left">
        <h2 className="text-2xl font-bold tracking-tight text-white">Establish Connection</h2>
        <p className="text-sm text-zinc-400">Sign in with your corporate credentials.</p>
      </div>

      {error && (
        <div className="flex items-start gap-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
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
            disabled={isLoading}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400" htmlFor="password">
            Security Key
          </label>
          <input
            id="password"
            type="password"
            required
            disabled={isLoading}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold text-sm"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign In"}
        </button>
      </form>

      <div className="text-center text-sm text-zinc-500 space-y-2">
        <p>
          <Link to="/auth/forgot-password" className="text-emerald-400 hover:underline">
            Forgot security key?
          </Link>
        </p>
        <p>
          New operator?{" "}
          <Link to="/auth/register" className="text-emerald-400 hover:underline font-medium">
            Provision account
          </Link>
        </p>
      </div>
    </div>
  );
}
