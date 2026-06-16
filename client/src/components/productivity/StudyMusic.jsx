import { useEffect, useMemo, useRef, useState } from "react";

import binuralBeats from "../../assets/binuralBeats.mp3";
import studyMusic3 from "../../assets/study music3.mp3";
import studyMusic2 from "../../assets/studyMusic 2.mp3";

const LS_KEY = "deepfocus_study_music_v1";

const STUDY_TRACKS = [
  {
    id: "binural",
    label: "Binaural Beats",
    src: binuralBeats,
  },
  {
    id: "study3",
    label: "Study Music 3",
    src: studyMusic3,
  },
  {
    id: "study2",
    label: "Study Music 2",
    src: studyMusic2,
  },
];

const StudyMusic = () => {
  const audioRef = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [trackId, setTrackId] = useState("binural");
  const [volume, setVolume] = useState(0.35);

  const track = useMemo(
    () => STUDY_TRACKS.find((t) => t.id === trackId) || STUDY_TRACKS[0],
    [trackId]
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (typeof parsed?.enabled === "boolean") setEnabled(parsed.enabled);
      if (typeof parsed?.trackId === "string") setTrackId(parsed.trackId);
      if (typeof parsed?.volume === "number") setVolume(parsed.volume);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ enabled, trackId, volume }));
    } catch {
      // ignore
    }
  }, [enabled, trackId, volume]);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(track.src);
      audioRef.current.loop = true;
    } else {
      audioRef.current.src = track.src;
    }

    if (audioRef.current) {
      audioRef.current.volume = volume;
    }

    if (!enabled) {
      audioRef.current?.pause?.();
      return;
    }

    const playPromise = audioRef.current?.play?.();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // ignore autoplay restrictions; user must press Play
      });
    }
  }, [track.src, enabled]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    return () => {
      try {
        audioRef.current?.pause?.();
      } catch {
        // ignore
      }
      audioRef.current = null;
    };
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3 text-center">
          <i className="bi bi-music-note-beamed mr-1 text-blue-600"></i>Study Music
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setEnabled((v) => {
                const next = !v;
                if (!audioRef.current) return next;

                if (!next) {
                  audioRef.current.pause();
                } else {
                  // Restart on enable for a clean experience
                  audioRef.current.currentTime = 0;
                  const p = audioRef.current.play();
                  if (p && typeof p.catch === "function") p.catch(() => {});
                }
                return next;
              });
            }}
            className={
              "flex items-center gap-2 rounded-2xl border px-5 py-3 text-xs font-bold transition-all duration-300 cursor-pointer active:scale-[0.96] " +
              (enabled
                ? "border-blue-800 bg-blue-800 text-white shadow-lg shadow-blue-800/15"
                : "border-slate-200/80 bg-slate-50/60 text-slate-600 hover:border-blue-100 hover:bg-blue-50/40")
            }
          >
            <i className={`bi ${enabled ? "bi-pause-fill" : "bi-play-fill"}`}></i>
            {enabled ? "Pause" : "Play"}
          </button>

          {STUDY_TRACKS.map((t) => {
            const active = t.id === trackId;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTrackId(t.id);
                  if (enabled && audioRef.current) {
                    audioRef.current.currentTime = 0;
                    const p = audioRef.current.play();
                    if (p && typeof p.catch === "function") p.catch(() => {});
                  }
                }}
                className={
                  "flex items-center gap-2 rounded-2xl border px-5 py-3 text-xs font-bold transition-all duration-300 cursor-pointer active:scale-[0.96] " +
                  (active
                    ? "border-blue-800 bg-blue-800 text-white shadow-lg shadow-blue-800/15"
                    : "border-slate-200/80 bg-slate-50/60 text-slate-600 hover:border-blue-100 hover:bg-blue-50/40")
                }
              >
                <i className={"bi bi-disc" + (active ? "" : "")}></i>
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4 px-2">
          <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 text-center">
            Volume
          </label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => {
              const next = Number(e.target.value);
              setVolume(next);
              if (audioRef.current) audioRef.current.volume = next;
            }}
            className="w-full accent-blue-600"
          />
        </div>
      </div>

      <div className="text-center">
        <span className="text-[10px] font-bold text-slate-400">
          Note: some browsers require pressing <span className="text-slate-600">Play</span> first.
        </span>
      </div>
    </div>
  );
};

export default StudyMusic;


