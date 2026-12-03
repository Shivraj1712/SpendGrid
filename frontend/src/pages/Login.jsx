import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Landmark, UserCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const DEMO_CREDENTIALS = {
  email: "example@example.com",
  password: "NewPassword@123",
};

export default function Login() {
  const { login, isAuthenticated, loading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [demoSubmitting, setDemoSubmitting] = useState(false);

  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function performLogin(credentials, isDemo = false) {
    setError("");
    if (isDemo) {
      setDemoSubmitting(true);
    } else {
      setSubmitting(true);
    }
    try {
      await login(credentials);
      toast.success(
        isDemo ? "Demo session active" : "Signed in",
        isDemo
          ? "Signed in with the demo account."
          : "Welcome back to your SpendGrid ledger."
      );
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const msg = err.message || "Wrong email or password. Please check your credentials.";
      setError(msg);
      if (!err.status || err.status >= 500) {
        toast.error("Sign in failed", msg);
      }
    } finally {
      setSubmitting(false);
      setDemoSubmitting(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    await performLogin({ email: trimmedEmail, password }, false);
  }

  async function handleDemoLogin() {
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    await performLogin(DEMO_CREDENTIALS, true);
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#FAF7F1] px-4 py-12">
      <div className="sg-page-enter mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-center">
          <Link to="/" className="flex items-center gap-2.5 text-[#292524]">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#722F37] text-white">
              <Landmark className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <span className="font-display text-xl font-bold tracking-tight">SpendGrid</span>
          </Link>
        </div>

        <div className="sg-card p-7 sm:p-8">
          <div className="mb-6">
            <h1 className="text-xl font-semibold text-[#292524]">Sign in to your account</h1>
            <p className="mt-1 text-xs text-[#6B625B]">
              Enter your credentials to access your expense ledger.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-md border border-[#F5C2C7] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="sg-label">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="sg-input"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="sg-label">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="sg-input pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#6B625B] hover:text-[#292524]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.75} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || demoSubmitting}
              className="sg-btn-primary w-full py-2.5"
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#E8DCC6]" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#8C8177]">
              or
            </span>
            <div className="h-px flex-1 bg-[#E8DCC6]" />
          </div>

          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={submitting || demoSubmitting}
            className="sg-btn-secondary w-full py-2.5"
          >
            <UserCheck className="h-4 w-4 text-[#722F37]" strokeWidth={1.75} />
            <span>{demoSubmitting ? "Signing in to demo..." : "Sign in with Demo Account"}</span>
          </button>

          <p className="mt-6 border-t border-[#E8DCC6] pt-5 text-center text-xs text-[#6B625B]">
            New to SpendGrid?{" "}
            <Link to="/register" className="font-semibold text-[#722F37] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
