import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const RegisterPage = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !email.trim() || !password || !confirmPassword) {
      return setError("All fields are required");
    }

    if (username.length < 3) {
      return setError("Username must be at least 3 characters");
    }

    if (password.length < 6) {
      return setError("Password must be at least 6 characters");
    }

    if (password !== confirmPassword) {
      return setError("Passwords do not match");
    }

    try {
      setError("");
      setSubmitting(true);
      const data = await register(username, email, password);
      if (data?.requiresVerification) {
        navigate("/verify", { state: { email } });
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.message || "Signup failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-72px)] flex items-center justify-center p-6 relative overflow-hidden bg-gradient-to-r from-gray-100 via-white to-gray-100">
      {/* Decorative Blur Spheres */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-blue-400/20 blur-[100px] pointer-events-none"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-indigo-400/20 blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md glass-card rounded-[2.5rem] overflow-hidden relative border border-white/60 shadow-2xl">
        {/* Colorful top border effect */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600"></div>

        <div className="p-8 sm:p-10">
          {/* Logo & Header */}
          <div className="text-center mb-6">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-blue-800 to-blue-600 text-white shadow-lg shadow-blue-800/20 mb-4 animate-float">
              <i className="bi bi-person-plus-fill bi-xl"></i>
            </div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">Create Account</h2>
            <p className="text-xs text-slate-500 mt-2 font-medium">Join us for structured learning and deep focus sessions</p>
          </div>

          {error && (
            <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-red-50/80 border border-red-100 text-red-700 text-xs font-semibold shadow-sm">
              <i className="bi bi-exclamation-triangle-fill text-red-600 shrink-0 mt-0.5"></i>
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block">
                Username
              </label>
              <div className="relative">
                <i className="bi bi-person absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="john_doe"
                  className="w-full h-11 pl-11 pr-4 bg-white/70 border border-slate-200/80 rounded-xl outline-none focus:ring-4 focus:ring-blue-800/10 focus:border-blue-800 transition-all text-slate-800 text-sm font-semibold shadow-sm"
                />
              </div>
            </div>

            {/* Email Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block">
                Email Address
              </label>
              <div className="relative">
                <i className="bi bi-envelope absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-11 pl-11 pr-4 bg-white/70 border border-slate-200/80 rounded-xl outline-none focus:ring-4 focus:ring-blue-800/10 focus:border-blue-800 transition-all text-slate-800 text-sm font-semibold shadow-sm"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block">
                Password
              </label>
              <div className="relative">
                <i className="bi bi-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 pl-11 pr-12 bg-white/70 border border-slate-200/80 rounded-xl outline-none focus:ring-4 focus:ring-blue-800/10 focus:border-blue-800 transition-all text-slate-800 text-sm font-semibold shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-4 -translate-y-1/2 text-slate-500 hover:text-slate-900 transition"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <i className={showPassword ? "bi bi-eye-slash" : "bi bi-eye"}></i>
                </button>
              </div>
            </div>

            {/* Confirm Password Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block">
                Confirm Password
              </label>
              <div className="relative">
                <i className="bi bi-shield-check absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 pl-11 pr-12 bg-white/70 border border-slate-200/80 rounded-xl outline-none focus:ring-4 focus:ring-blue-800/10 focus:border-blue-800 transition-all text-slate-800 text-sm font-semibold shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute top-1/2 right-4 -translate-y-1/2 text-slate-500 hover:text-slate-900 transition"
                  aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                >
                  <i className={showConfirmPassword ? "bi bi-eye-slash" : "bi bi-eye"}></i>
                </button>
              </div>
            </div>

            {/* Register Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 bg-gradient-to-r from-blue-800 to-blue-600 hover:from-blue-900 hover:to-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-800/15 flex items-center justify-center gap-2 transition duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer mt-2"
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm animate-spin inline-block w-4 h-4 border-2 rounded-full border-t-transparent mr-1" role="status"></span>
                  Deploying Profile...
                </>
              ) : (
                <>
                  <i className="bi bi-person-check-fill"></i>
                  Create Profile
                </>
              )}
            </button>
          </form>

          {/* Login Link */}
          <p className="text-center text-xs text-slate-500 mt-6 font-semibold">
            Already registered?{" "}
            <Link to="/login" className="font-extrabold text-blue-800 hover:text-blue-700 transition">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
