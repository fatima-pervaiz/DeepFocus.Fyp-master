import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const FEATURES = [
  {
    icon: "bi-search-heart-fill",
    color: "from-blue-600 to-indigo-600",
    shadow: "shadow-blue-500/20",
    title: "AI-Powered Search",
    desc: "Multi-source search across YouTube, Wikipedia & curated academic databases with intelligent ranking.",
  },
  {
    icon: "bi-robot",
    color: "from-violet-600 to-purple-600",
    shadow: "shadow-violet-500/20",
    title: "Deep AI Tutor",
    desc: "Get personalized step-by-step learning paths, topic breakdowns, and instant answers — all in your sidebar.",
  },
  {
    icon: "bi-bullseye",
    color: "from-emerald-500 to-teal-600",
    shadow: "shadow-emerald-500/20",
    title: "Focus & Productivity",
    desc: "Pomodoro timer, study mode with ambient sounds, task manager, and session tracking built for students.",
  },
  {
    icon: "bi-collection-play-fill",
    color: "from-orange-500 to-amber-500",
    shadow: "shadow-orange-500/20",
    title: "Unified Content",
    desc: "Videos, articles, and full courses side by side — no tab switching, no friction. Just pure learning.",
  },
];

const STATS = [
  { value: "50K+", label: "Learning Resources" },
  { value: "AI", label: "Powered Tutor" },
  { value: "4-in-1", label: "Content Types" },
  { value: "Free", label: "To Get Started" },
];

const WelcomePage = () => {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-50 to-white">
      
      {/* ── Animated Background Orbs ── */}
      <div
        className="absolute -top-60 -left-60 w-[700px] h-[700px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)",
          animation: "drift1 14s ease-in-out infinite",
        }}
      />
      <div
        className="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)",
          animation: "drift2 18s ease-in-out infinite",
        }}
      />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(226,232,240,0.5) 0%, transparent 60%)",
        }}
      />

      {/* ── Floating Particles ── */}
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: `${Math.random() * 6 + 3}px`,
            height: `${Math.random() * 6 + 3}px`,
            top: `${Math.random() * 80 + 5}%`,
            left: `${Math.random() * 90 + 2}%`,
            background: `rgba(${i % 2 === 0 ? "147,197,253" : "196,181,253"},${Math.random() * 0.4 + 0.2})`,
            animation: `float ${Math.random() * 6 + 6}s ease-in-out ${Math.random() * 4}s infinite`,
          }}
        />
      ))}

      {/* ── Navbar strip ── */}
      <nav className="relative z-10 flex items-center justify-between px-6 sm:px-10 pt-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <i className="bi bi-bullseye text-white text-lg"></i>
          </div>
          <span className="text-slate-900 font-black text-xl tracking-tight">DeepFocus</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="text-slate-600 hover:text-slate-900 text-sm font-semibold transition px-4 py-2"
          >
            Log In
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition"
          >
            Sign Up Free
          </Link>
        </div>
      </nav>

      {/* ── HERO ── */}
      <div
        className="relative z-10 max-w-5xl mx-auto px-6 pt-20 pb-12 text-center"
        style={{
          opacity: loaded ? 1 : 0,
          transform: loaded ? "translateY(0)" : "translateY(30px)",
          transition: "opacity 0.9s ease, transform 0.9s ease",
        }}
      >
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-blue-400/30 bg-blue-500/10 text-blue-300 text-xs font-bold mb-8 backdrop-blur-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          AI-Enhanced Educational Platform
        </div>

        {/* Main Heading */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-slate-800 leading-[1.05] tracking-tight mb-6">
          Learn Deeper,{" "}
          <span
            style={{
              background: "linear-gradient(135deg, #60a5fa 0%, #a78bfa 50%, #818cf8 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Focus Better
          </span>
        </h1>

        <p className="text-lg text-slate-600 font-medium max-w-2xl mx-auto leading-relaxed mb-10">
          DeepFocus unifies videos, articles, and courses into one AI-powered search engine
          — with a built-in tutor and productivity suite designed for students.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link
            to="/register"
            className="group flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-base text-white transition-all duration-300 active:scale-[0.97] shadow-2xl shadow-blue-500/25"
            style={{
              background: "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)",
            }}
          >
            <i className="bi bi-rocket-takeoff-fill group-hover:rotate-12 transition-transform duration-300"></i>
            Get Started — It's Free
            <i className="bi bi-arrow-right group-hover:translate-x-1 transition-transform duration-200"></i>
          </Link>
          <Link
            to="/login"
            className="flex items-center gap-2 px-8 py-4 rounded-2xl font-bold text-base text-white/80 hover:text-white border border-white/15 hover:border-white/30 transition-all duration-300 backdrop-blur-sm hover:bg-white/5"
          >
            <i className="bi bi-box-arrow-in-right"></i>
            Sign In to Continue
          </Link>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto mb-20">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-4 text-center"
            >
              <p className="text-2xl font-black text-slate-800">{stat.value}</p>
              <p className="text-xs text-slate-500/70 font-semibold mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── FEATURES GRID ── */}
      <div
        className="relative z-10 max-w-5xl mx-auto px-6 pb-24"
        style={{
          opacity: loaded ? 1 : 0,
          transform: loaded ? "translateY(0)" : "translateY(40px)",
          transition: "opacity 1s ease 0.3s, transform 1s ease 0.3s",
        }}
      >
        <p className="text-center text-xs font-black uppercase tracking-[0.2em] text-white/40 mb-8">
          Everything you need to learn effectively
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="group rounded-[1.75rem] border border-white/10 bg-white/5 backdrop-blur-md p-6 hover:bg-white/10 hover:border-white/20 transition-all duration-300 cursor-default"
            >
              <div
                className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} ${f.shadow} shadow-lg flex items-center justify-center text-white text-xl mb-4 group-hover:scale-110 transition-transform duration-300`}
              >
                <i className={`bi ${f.icon}`}></i>
              </div>
              <h3 className="text-base font-black text-slate-800 mb-2">{f.title}</h3>
              <p className="text-sm text-slate-600/70 font-medium leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-14">
          <div className="inline-block rounded-[2rem] border border-white/10 bg-white/5 backdrop-blur-sm px-10 py-8">
            <p className="text-2xl font-black text-slate-800 mb-2">Ready to deep focus?</p>
            <p className="text-sm text-slate-600/70 mb-6">Join students already using DeepFocus to study smarter.</p>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-black text-sm text-white transition-all duration-300 active:scale-[0.97]"
              style={{
                background: "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)",
                boxShadow: "0 8px 32px rgba(99,102,241,0.25)",
              }}
            >
              <i className="bi bi-person-plus-fill"></i>
              Create Free Account
            </Link>
          </div>
        </div>
      </div>

      {/* ── CSS Keyframes ── */}
      <style>{`
        @keyframes drift1 {
          0%, 100% { transform: translate(0,0) scale(1); }
          33% { transform: translate(60px, -40px) scale(1.08); }
          66% { transform: translate(-30px, 50px) scale(0.95); }
        }
        @keyframes drift2 {
          0%, 100% { transform: translate(0,0) scale(1); }
          33% { transform: translate(-80px, 50px) scale(1.05); }
          66% { transform: translate(40px, -60px) scale(0.97); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.6; }
          50% { transform: translateY(-20px) rotate(180deg); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default WelcomePage;
