import { useState, useEffect, useRef, useCallback } from "react";

const PRESETS = [
  { label: "Focus", minutes: 25, icon: "bi-bullseye", color: "from-blue-700 to-indigo-600", ring: "#3b82f6" },
  { label: "Short Break", minutes: 5, icon: "bi-cup-hot-fill", color: "from-emerald-500 to-teal-500", ring: "#10b981" },
  { label: "Long Break", minutes: 15, icon: "bi-moon-stars-fill", color: "from-violet-600 to-purple-600", ring: "#8b5cf6" },
  { label: "Deep Work", minutes: 50, icon: "bi-fire", color: "from-orange-500 to-amber-500", ring: "#f59e0b" },
];

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const FocusTimer = () => {
  const [preset, setPreset] = useState(PRESETS[0]);
  const [totalSeconds, setTotalSeconds] = useState(PRESETS[0].minutes * 60);
  const [remaining, setRemaining] = useState(PRESETS[0].minutes * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const intervalRef = useRef(null);

  const progress = remaining / totalSeconds;
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

  const fmt = (s) => {
    const m = Math.floor(s / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            setSessions((s) => s + 1);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const selectPreset = useCallback((p) => {
    setRunning(false);
    setPreset(p);
    setTotalSeconds(p.minutes * 60);
    setRemaining(p.minutes * 60);
  }, []);

  const handleReset = useCallback(() => {
    setRunning(false);
    setRemaining(totalSeconds);
  }, [totalSeconds]);

  const isDone = remaining === 0;

  return (
    <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm space-y-5">
      {/* Preset Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => selectPreset(p)}
            className={`flex flex-col items-center gap-1 py-2.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-200 cursor-pointer active:scale-[0.96] ${
              preset.label === p.label
                ? `bg-gradient-to-br ${p.color} text-white shadow-md`
                : "bg-slate-50 border border-slate-200 text-slate-500 hover:bg-slate-100"
            }`}
          >
            <i className={`bi ${p.icon} text-sm`}></i>
            {p.label}
          </button>
        ))}
      </div>

      {/* SVG Ring Timer */}
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-40 h-40">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            {/* Track */}
            <circle
              cx="60" cy="60" r={RADIUS}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="8"
            />
            {/* Progress */}
            <circle
              cx="60" cy="60" r={RADIUS}
              fill="none"
              stroke={isDone ? "#10b981" : preset.ring}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              style={{ transition: "stroke-dashoffset 0.8s ease, stroke 0.4s ease" }}
            />
          </svg>
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-black text-slate-800 tracking-tight leading-none">
              {isDone ? "✓" : fmt(remaining)}
            </span>
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 mt-1">
              {isDone ? "Complete!" : preset.label}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleReset}
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer active:scale-[0.93] flex items-center justify-center"
          >
            <i className="bi bi-arrow-counterclockwise text-base"></i>
          </button>

          <button
            onClick={() => setRunning((r) => !r)}
            disabled={isDone}
            className={`h-12 px-8 rounded-xl font-black text-sm text-white flex items-center gap-2 shadow-md transition-all duration-200 cursor-pointer active:scale-[0.96] disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-br ${preset.color}`}
          >
            {running ? (
              <><i className="bi bi-pause-fill text-base"></i> Pause</>
            ) : (
              <><i className="bi bi-play-fill text-base"></i> {isDone ? "Done" : "Start"}</>
            )}
          </button>
        </div>
      </div>

      {/* Session counter */}
      {sessions > 0 && (
        <div className="flex items-center justify-center gap-2 text-xs text-emerald-700 font-bold bg-emerald-50 border border-emerald-100 rounded-xl py-2.5">
          <i className="bi bi-trophy-fill text-emerald-600"></i>
          {sessions} session{sessions > 1 ? "s" : ""} completed today!
        </div>
      )}
    </div>
  );
};

export default FocusTimer;
