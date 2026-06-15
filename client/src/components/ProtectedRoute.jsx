import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  // Show premium loading screen while auth state resolves
  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #1e3a5f 100%)" }}
      >
        {/* Background orb */}
        <div
          className="absolute w-96 h-96 rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
          }}
        />
        <div className="relative flex flex-col items-center gap-5">
          {/* Logo */}
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl"
            style={{ background: "linear-gradient(135deg, #2563eb, #4f46e5)" }}
          >
            <i className="bi bi-bullseye text-white text-2xl"></i>
          </div>
          {/* Spinner */}
          <div
            className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: "rgba(147,197,253,0.4)", borderTopColor: "transparent" }}
          ></div>
          <span
            className="text-[10px] font-black uppercase tracking-[0.25em]"
            style={{ color: "rgba(148,163,184,0.8)" }}
          >
            Verifying session...
          </span>
        </div>
      </div>
    );
  }

  // Redirect unauthenticated users to the beautiful welcome page
  if (!user) {
    return <Navigate to="/welcome" replace />;
  }

  return children;
}
