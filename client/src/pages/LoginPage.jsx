import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!emailOrUsername.trim() || !password) {
      return setError("Please enter your email or username and password");
    }

    try {
      setError("");
      setSubmitting(true);
      await login(emailOrUsername, password);
      navigate("/");
    } catch (err) {
      if (err.requiresVerification) {
        navigate("/verify", { state: { email: err.email || emailOrUsername } });
      } else {
        setError(err.message || "Invalid credentials. Please try again.");
      }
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
          <div className="text-center mb-8">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-blue-800 to-blue-600 text-white shadow-lg shadow-blue-800/20 mb-4 animate-float">
              <i className="bi bi-shield-lock-fill bi-xl"></i>
            </div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">Welcome Back!</h2>
            <p className="text-xs text-slate-500 mt-2 font-medium">Log in to resume your educational deep work</p>
          </div>



          {error && (
            <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-red-50/80 border border-red-100 text-red-700 text-xs font-semibold shadow-sm">
              <i className="bi bi-exclamation-triangle-fill text-red-600 shrink-0 mt-0.5"></i>
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Input Email/Username */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block">
                Email or Username
              </label>
              <div className="relative">
                <i className="bi bi-envelope absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input
                  type="text"
                  value={emailOrUsername}
                  onChange={(e) => setEmailOrUsername(e.target.value)}
                  placeholder="name@example.com or username"
                  className="w-full h-12 pl-11 pr-4 bg-white/70 border border-slate-200/80 rounded-xl outline-none focus:ring-4 focus:ring-blue-800/10 focus:border-blue-800 transition-all text-slate-800 text-sm font-semibold shadow-sm"
                />
              </div>
            </div>

            {/* Input Password */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-[10px] font-black text-blue-800 hover:text-blue-700 uppercase tracking-wider transition"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <i className="bi bi-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-12 pl-11 pr-12 bg-white/70 border border-slate-200/80 rounded-xl outline-none focus:ring-4 focus:ring-blue-800/10 focus:border-blue-800 transition-all text-slate-800 text-sm font-semibold shadow-sm"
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

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 bg-gradient-to-r from-blue-800 to-blue-600 hover:from-blue-900 hover:to-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-800/15 flex items-center justify-center gap-2 transition duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm animate-spin inline-block w-4 h-4 border-2 rounded-full border-t-transparent mr-1" role="status"></span>
                  Securing Connection...
                </>
              ) : (
                <>
                  <i className="bi bi-unlock-fill"></i>
                  Access DeepFocus
                </>
              )}
            </button>
          </form>

          {/* Create Account Link */}
          <p className="text-center text-xs text-slate-500 mt-8 font-semibold">
            New to DeepFocus?{" "}
            <Link to="/register" className="font-extrabold text-blue-800 hover:text-blue-700 transition">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
