import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authService } from "../auth.service";
import { AlertCircle, Loader2 } from "lucide-react";

const DEPARTMENTS = [
  "Operations",
  "Engineering",
  "Logistics",
  "Human Resources",
  "Security",
  "Management"
];

export default function RegisterForm() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!department) {
      setError("Please assign a operational department node.");
      return;
    }

    setIsLoading(true);

    try {
      await authService.register(email, password, name, department);
      // Successful registration triggers global store updates 
      // Redirect straight to OTP verification view
      navigate("/auth/verify-otp");
    } catch (err: any) {
      console.error("Registration error intercepted:", err);
      if (err.code === "auth/email-already-in-use") {
        setError("This corporate email is already registered inside the network.");
      } else if (err.code === "auth/weak-password") {
        setError("Security key matrix too weak. Password must be at least 6 characters.");
      } else {
        setError(err.response?.data?.error || err.message || "An unexpected provisioning failure occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Content */}
      <div className="space-y-2 text-center md:text-left">
        <h2 className="text-2xl font-bold tracking-tight text-white">Provision Asset Profile</h2>
        <p className="text-sm text-zinc-400">Initialize your baseline operational credentials within the ecosystem.</p>
      </div>

      {/* Error Output Alert */}
      {error && (
        <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Form Infrastructure */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Full Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400" htmlFor="name">
            Full Identity Name
          </label>
          <input
            id="name"
            type="text"
            required
            disabled={isLoading}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Mercer"
            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition-colors text-sm disabled:opacity-50"
          />
        </div>

        {/* Corporate Email */}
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
            placeholder="name@company.com"
            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition-colors text-sm disabled:opacity-50"
          />
        </div>

        {/* Operational Department Dropdown Selection */}
        <div className="space-y-1.5">
          <label className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400" htmlFor="department">
            Assigned Department Node
          </label>
          <select
            id="department"
            required
            disabled={isLoading}
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500 transition-colors text-sm disabled:opacity-50 appearance-none cursor-pointer"
          >
            <option value="" className="text-zinc-600">Select Department...</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept} className="bg-zinc-950 text-white">
                {dept}
              </option>
            ))}
          </select>
        </div>

        {/* Password Registration */}
        <div className="space-y-1.5">
          <label className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400" htmlFor="password">
            Security Key Assignment
          </label>
          <input
            id="password"
            type="password"
            required
            disabled={isLoading}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition-colors text-sm disabled:opacity-50"
          />
        </div>

        {/* Form Submission Action */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/40 text-zinc-950 font-semibold tracking-wide transition-all text-sm shadow-lg shadow-emerald-500/10 active:scale-[0.98] mt-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Provisioning Registry...
            </>
          ) : (
            "Request Account Sync"
          )}
        </button>
      </form>

      {/* Redirection link back to base authorization layout */}
      <div className="text-center font-sans text-sm text-zinc-500">
        Already mapping metadata?{" "}
        <Link to="/auth/login" className="text-emerald-400 hover:underline font-medium focus:outline-none">
          Establish Connection
        </Link>
      </div>
    </div>
  );
}