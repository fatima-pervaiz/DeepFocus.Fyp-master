import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { saveFocusSessionApi } from "../../services/api";


const PRESETS = [
  { label: "Focus", minutes: 25, icon: "bi-bullseye", color: "from-blue-700 to-indigo-600", ring: "#3b82f6" },
  { label: "Short Break", minutes: 5, icon: "bi-cup-hot-fill", color: "from-emerald-500 to-teal-500", ring: "#10b981" },
  { label: "Long Break", minutes: 15, icon: "bi-moon-stars-fill", color: "from-violet-600 to-purple-600", ring: "#8b5cf6" },
  { label: "Deep Work", minutes: 50, icon: "bi-fire", color: "from-orange-500 to-amber-500", ring: "#f59e0b" },
];

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const LS_KEY = "deepfocus_timer_v1";
const LS_ALERT_KEY = "deepfocus_timer_completed_alerted_v1";

const safeJsonParse = (value) => {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

const FocusTimer = () => {
  const [preset, setPreset] = useState(PRESETS[0]);
  const [totalSeconds, setTotalSeconds] = useState(PRESETS[0].minutes * 60);
  const [remaining, setRemaining] = useState(PRESETS[0].minutes * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const intervalRef = useRef(null);
  const [endAt, setEndAt] = useState(null);

  const progress = totalSeconds > 0 ? remaining / totalSeconds : 0;
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);


  const fmt = (s) => {
    const m = Math.floor(s / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  // Rehydrate timer from localStorage and keep it accurate using `endAt`.
  useEffect(() => {
    const raw = safeJsonParse(localStorage.getItem(LS_KEY));
    if (!raw) return;

    const loadedPreset = PRESETS.find((p) => p.label === raw?.presetLabel);
    const nextPreset = loadedPreset || PRESETS[0];

    const loadedTotalSeconds = Number.isFinite(raw?.totalSeconds) ? raw.totalSeconds : nextPreset.minutes * 60;
    const loadedRemaining = Number.isFinite(raw?.remaining) ? raw.remaining : loadedTotalSeconds;
    const loadedRunning = Boolean(raw?.running);
    const loadedEndAt = Number.isFinite(raw?.endAt) ? raw.endAt : null;

    setPreset(nextPreset);
    setTotalSeconds(loadedTotalSeconds);
    setRemaining(loadedRemaining);
    setRunning(loadedRunning);
    setEndAt(loadedEndAt);
  }, []);

  // Drive the UI from `endAt` so it survives component unmount/navigation.
  useEffect(() => {
  const tick = () => {
      if (!running || !endAt) return;

      const now = Date.now();
      const rem = Math.max(0, Math.ceil((endAt - now) / 1000));
      setRemaining(rem);

      if (rem <= 0) {
        setRunning(false);
        setEndAt(null);
        setSessions((s) => s + 1);

        // Persist that the timer completed so returning to the page triggers an alert.
        localStorage.setItem(LS_ALERT_KEY, JSON.stringify({ completedAt: Date.now() }));

        // Save analytics only for logged-in users (DB-backed)
        if (user) {
          // Save exactly once per completion (component completion guard)
          const durationMinutes = Number(preset?.minutes) || 25;
          const duration = durationMinutes * 1; // backend expects minutes
          saveFocusSessionApi(duration, preset?.label)
            .catch((e) => console.error("Failed to save focus session:", e.message));
        }

        clearInterval(intervalRef.current);
      }
    };

    if (running && endAt) {
      tick();
      intervalRef.current = setInterval(tick, 500);
      return () => clearInterval(intervalRef.current);
    }

    clearInterval(intervalRef.current);
    return undefined;
  }, [running, endAt]);

  // Persist current timer state.
  useEffect(() => {
    const payload = {
      presetLabel: preset?.label,
      totalSeconds,
      remaining,
      running,
      endAt,
      savedAt: Date.now(),
    };
    localStorage.setItem(LS_KEY, JSON.stringify(payload));
  }, [preset, totalSeconds, remaining, running, endAt]);

  const { user } = useAuth();

  // Alert once when timer completes, even if user was on another page.
  useEffect(() => {
    const rawAlert = safeJsonParse(localStorage.getItem(LS_ALERT_KEY));
    if (!rawAlert?.completedAt) return;

    // If the timer is already finished in storage, show alert once per completion.
    if (remaining === 0 && !running) {
      // Clear immediately to make it a true one-time alert.
      localStorage.removeItem(LS_ALERT_KEY);
      // eslint-disable-next-line no-alert
      alert("DeepFocus session complete!");
    }
  }, []);

  const selectPreset = useCallback((p) => {
    setRunning(false);
    setEndAt(null);
    setPreset(p);
    setTotalSeconds(p.minutes * 60);
    setRemaining(p.minutes * 60);
  }, []);


  const handleReset = useCallback(() => {
    setRunning(false);
    setRemaining(totalSeconds);
  }, [totalSeconds]);

  const isDone = remaining === 0;

  useEffect(() => {
    // Keep `endAt` in sync when we finish or reset.
    if (isDone) {
      setEndAt(null);
    }
  }, [isDone]);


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
            onClick={() => {
              // Start/resume
              setRunning((prevRunning) => {
                if (prevRunning) {
                  // Pause
                  setEndAt(null);
                  return false;
                }

                // Start: set endAt based on currently selected remaining.
                const nextTotal = totalSeconds;
                const nextRemaining = remaining;
                const durationMs = Math.max(0, nextRemaining) * 1000;
                const newEndAt = Date.now() + durationMs;
                setEndAt(newEndAt);
                setSessions((s) => s);
                return true;
              });
            }}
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
