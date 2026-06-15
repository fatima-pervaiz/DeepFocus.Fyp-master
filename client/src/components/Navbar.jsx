import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect } from "react";
import axios from "axios";

const Navbar = () => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [dbConnected, setDbConnected] = useState(true);

  useEffect(() => {
    const checkDb = async () => {
      try {
        const res = await axios.get("/api/health");
        setDbConnected(res.data?.env?.mongodbConfigured || true);
      } catch {
        setDbConnected(false);
      }
    };
    checkDb();
    const interval = setInterval(checkDb, 20000);
    return () => clearInterval(interval);
  }, []);

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const navLinks = [
    { path: "/", label: "DF Search", icon: "bi-search-heart" },
    { path: "/productivity", label: "DF Tools", icon: "bi-lightning-charge-fill" },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/80 backdrop-blur-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-[72px] flex items-center justify-between">

          {/* ── Logo ── */}
          <Link to="/" className="group flex items-center gap-3.5 transition-all duration-300 active:scale-[0.97]">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-800 to-blue-600 text-white shadow-lg shadow-blue-800/20 transition-all duration-300 group-hover:shadow-blue-800/30 group-hover:scale-105">
              <i className="bi bi-bullseye bi-lg"></i>
              <div className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-400 border-2 border-white pulse-glow"></div>
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-[17px] font-extrabold text-slate-800 tracking-tight group-hover:text-blue-800 transition">
                DeepFocus
              </span>
              <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600/80">
                <i className="bi bi-stars bi-xs mr-1"></i>AI Learning
              </span>
            </div>
          </Link>

          {/* ── Nav Links ── */}
          <div className="flex items-center gap-1 rounded-2xl border border-slate-100 bg-slate-50/80 p-1.5">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-all duration-300 active:scale-[0.96] ${
                    active
                      ? "bg-white text-blue-800 shadow-md shadow-slate-200/60"
                      : "text-slate-500 hover:bg-white/60 hover:text-slate-800"
                  }`}
                >
                  <i className={`bi ${link.icon} ${active ? "text-blue-700" : "text-slate-400"}`}></i>
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          {/* ── Right Section ── */}
          <div className="flex items-center gap-3">
            {!dbConnected && (
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200/60 text-amber-700 text-[10px] font-bold">
                <i className="bi bi-wifi-off bi-xs"></i>
                <span>Demo Mode</span>
              </div>
            )}

            {user ? (
              <div className="flex items-center gap-2.5">
                <div className="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50/80 border border-blue-100 text-blue-800 text-xs font-bold">
                  <i className="bi bi-person-circle bi-sm"></i>
                  <span>{user.username}</span>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 text-xs font-bold border border-slate-200/60 hover:border-red-200 transition-all duration-200 cursor-pointer active:scale-[0.96]"
                >
                  <i className="bi bi-box-arrow-right bi-sm"></i>
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-blue-800 transition duration-200"
                >
                  <i className="bi bi-box-arrow-in-right bi-sm"></i>
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="flex items-center gap-1.5 px-4.5 py-2.5 rounded-xl bg-gradient-to-r from-blue-800 to-blue-600 hover:from-blue-900 hover:to-blue-700 text-white text-xs font-bold shadow-lg shadow-blue-800/15 transition-all duration-200 active:scale-[0.97]"
                >
                  <i className="bi bi-person-plus-fill bi-sm"></i>
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
