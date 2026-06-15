import { useState, useEffect } from "react";

const StudyMode = () => {
  const [isActive, setIsActive] = useState(false);
  const [elapsedMinutes, setElapsedMinutes] = useState(0);
  const [ambiance, setAmbiance] = useState("silent");

  useEffect(() => {
    let interval;
    if (isActive) {
      interval = setInterval(() => {
        setElapsedMinutes((prev) => prev + 1);
      }, 60000);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  const ambianceOptions = [
    { id: "silent", label: "Silent", icon: "bi-volume-mute-fill", color: "slate" },
    { id: "rain", label: "Rain", icon: "bi-cloud-rain-fill", color: "blue" },
    { id: "cafe", label: "Café", icon: "bi-cup-hot-fill", color: "amber" },
    { id: "forest", label: "Forest", icon: "bi-tree-fill", color: "emerald" },
  ];

  const tips = [
    { icon: "bi-phone-flip", text: "Put your phone on silent mode" },
    { icon: "bi-door-closed-fill", text: "Close unnecessary browser tabs" },
    { icon: "bi-droplet-fill", text: "Keep water nearby" },
    { icon: "bi-lightbulb-fill", text: "Set proper lighting" },
  ];

  return (
    <div className="space-y-8">
      {/* Header & Activation Button */}
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-indigo-600 to-blue-800 text-white shadow-lg shadow-blue-800/15">
          <i className={`bi ${isActive ? "bi-eye-fill" : "bi-book-half"} bi-lg`}></i>
        </div>

        <h3 className="text-lg font-black text-slate-800 tracking-tight">
          {isActive ? "Deep Study Active" : "Enter Study Mode"}
        </h3>
        <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">
          {isActive ? `${elapsedMinutes} min elapsed — stay focused!` : "Eliminate distractions and focus deeply"}
        </p>
      </div>

      {/* Big Toggle */}
      <div className="flex justify-center">
        <button
          onClick={() => {
            if (isActive) setElapsedMinutes(0);
            setIsActive(!isActive);
          }}
          className={
            "h-14 px-10 rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg transition active:scale-[0.97] cursor-pointer flex items-center gap-2.5 " +
            (isActive
              ? "bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white shadow-red-600/15"
              : "bg-gradient-to-r from-blue-800 to-blue-600 hover:from-blue-900 hover:to-blue-700 text-white shadow-blue-800/15")
          }
        >
          <i className={`bi ${isActive ? "bi-stop-fill" : "bi-play-fill"} bi-md`}></i>
          {isActive ? "End Session" : "Start Study Mode"}
        </button>
      </div>

      {/* Ambiance Selector */}
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3 text-center">
          <i className="bi bi-music-note-beamed mr-1 text-blue-600"></i>Ambient Sound
        </p>
        <div className="flex flex-wrap justify-center gap-2.5">
          {ambianceOptions.map((opt) => {
            const active = ambiance === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setAmbiance(opt.id)}
                className={
                  "flex items-center gap-2 rounded-2xl border px-5 py-3 text-xs font-bold transition-all duration-300 cursor-pointer active:scale-[0.96] " +
                  (active
                    ? "border-blue-800 bg-blue-800 text-white shadow-lg shadow-blue-800/15"
                    : "border-slate-200/80 bg-slate-50/60 text-slate-600 hover:border-blue-100 hover:bg-blue-50/40")
                }
              >
                <i className={`bi ${opt.icon} ${active ? "text-white" : "text-blue-600"}`}></i>
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Focus Tips */}
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">
          <i className="bi bi-stars mr-1 text-amber-500"></i>Focus Tips
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {tips.map((tip, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 hover:border-blue-100 transition"
            >
              <div className="rounded-xl bg-white border border-slate-100 p-2.5 text-blue-700 shadow-sm shrink-0">
                <i className={`bi ${tip.icon}`}></i>
              </div>
              <span className="text-xs font-bold text-slate-600">{tip.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudyMode;
