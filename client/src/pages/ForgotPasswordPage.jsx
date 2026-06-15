import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const { forgotPassword, resetPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [step, setStep] = useState(1); // 1 = Request, 2 = Verify & Reset

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Cooldown countdown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      return setError("Please enter your email address");
    }

    try {
      setError("");
      setSuccess("");
      setSubmitting(true);
      const res = await forgotPassword(email);
      setSuccess(res.message || "OTP code sent successfully!");
      setCooldown(60);
      setStep(2);
    } catch (err) {
      setError(err.message || "Failed to request password reset");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!email.trim() || !otp.trim() || !newPassword || !confirmPassword) {
      return setError("All fields are required");
    }
    if (otp.length !== 6) {
      return setError("OTP must be exactly 6 digits");
    }
    if (newPassword.length < 6) {
      return setError("Password must be at least 6 characters long");
    }
    if (newPassword !== confirmPassword) {
      return setError("Passwords do not match");
    }

    try {
      setError("");
      setSuccess("");
      setSubmitting(true);
      const res = await resetPassword(email, otp, newPassword);
      setSuccess(res.message || "Password has been reset successfully!");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError(err.message || "Failed to reset password. Please check the OTP.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || !email) return;

    try {
      setError("");
      setSuccess("");
      setSubmitting(true);
      await forgotPassword(email);
      setSuccess("A new OTP code has been sent to your email!");
      setCooldown(60);
    } catch (err) {
      setError(err.message || "Failed to resend OTP");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-72px)] flex items-center justify-center p-6 relative overflow-hidden bg-slate-50">
      {/* Decorative Blur Spheres */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-blue-400/10 blur-[100px] pointer-events-none"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-indigo-400/10 blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md glass-card rounded-[2.5rem] overflow-hidden relative border border-white/60 shadow-2xl">
        {/* Colorful top border effect */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600"></div>

        <div className="p-8 sm:p-10">
          {/* Logo & Header */}
          <div className="text-center mb-8">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-blue-800 to-blue-600 text-white shadow-lg shadow-blue-800/20 mb-4 animate-float">
              <i className="bi bi-key-fill bi-xl"></i>
            </div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">
              {step === 1 ? "Forgot Password" : "Reset Password"}
            </h2>
            <p className="text-xs text-slate-500 mt-2 font-medium">
              {step === 1
                ? "Enter your email to receive a password reset OTP"
                : "Enter the OTP code and choose your new password"}
            </p>
          </div>

          {error && (
            <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-red-50/80 border border-red-100 text-red-700 text-xs font-semibold shadow-sm">
              <i className="bi bi-exclamation-triangle-fill text-red-600 shrink-0 mt-0.5"></i>
              <p>{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-emerald-50/80 border border-emerald-100 text-emerald-700 text-xs font-semibold shadow-sm">
              <i className="bi bi-check-circle-fill text-emerald-600 shrink-0 mt-0.5"></i>
              <p>{success}</p>
            </div>
          )}

          {step === 1 ? (
            /* STEP 1: Enter Email */
            <form onSubmit={handleRequestOtp} className="space-y-6">
              <div className="space-y-2">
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
                    className="w-full h-12 pl-11 pr-4 bg-white/70 border border-slate-200/80 rounded-xl outline-none focus:ring-4 focus:ring-blue-800/10 focus:border-blue-800 transition-all text-slate-800 text-sm font-semibold shadow-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 bg-gradient-to-r from-blue-800 to-blue-600 hover:from-blue-900 hover:to-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-800/15 flex items-center justify-center gap-2 transition duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm animate-spin inline-block w-4 h-4 border-2 rounded-full border-t-transparent mr-1" role="status"></span>
                    Sending OTP...
                  </>
                ) : (
                  <>
                    <i className="bi bi-send-fill"></i>
                    Send Reset Code
                  </>
                )}
              </button>
            </form>
          ) : (
            /* STEP 2: Enter OTP & New Password */
            <form onSubmit={handleResetPassword} className="space-y-4">
              {/* Input OTP */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block">
                  6-Digit Reset Code
                </label>
                <div className="relative">
                  <i className="bi bi-hash absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full h-11 pl-11 pr-4 bg-white/70 border border-slate-200/80 rounded-xl outline-none focus:ring-4 focus:ring-blue-800/10 focus:border-blue-800 transition-all text-slate-800 text-lg font-black tracking-[0.5em] text-center placeholder:tracking-normal placeholder:font-semibold placeholder:text-sm shadow-sm"
                  />
                </div>
              </div>

              {/* New Password */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block">
                  New Password
                </label>
                <div className="relative">
                  <i className="bi bi-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 pl-11 pr-4 bg-white/70 border border-slate-200/80 rounded-xl outline-none focus:ring-4 focus:ring-blue-800/10 focus:border-blue-800 transition-all text-slate-800 text-sm font-semibold shadow-sm"
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block">
                  Confirm Password
                </label>
                <div className="relative">
                  <i className="bi bi-shield-check absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 pl-11 pr-4 bg-white/70 border border-slate-200/80 rounded-xl outline-none focus:ring-4 focus:ring-blue-800/10 focus:border-blue-800 transition-all text-slate-800 text-sm font-semibold shadow-sm"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 bg-gradient-to-r from-blue-800 to-blue-600 hover:from-blue-900 hover:to-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-800/15 flex items-center justify-center gap-2 transition duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer mt-4"
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm animate-spin inline-block w-4 h-4 border-2 rounded-full border-t-transparent mr-1" role="status"></span>
                    Resetting...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check2-circle"></i>
                    Update Password
                  </>
                )}
              </button>

              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={submitting || cooldown > 0}
                  className="text-xs font-bold text-blue-800 hover:text-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
                </button>
              </div>
            </form>
          )}

          {/* Bottom Back to login Option */}
          <div className="mt-8 text-center">
            <Link to="/login" className="text-xs font-semibold text-slate-400 hover:text-slate-650 transition">
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
