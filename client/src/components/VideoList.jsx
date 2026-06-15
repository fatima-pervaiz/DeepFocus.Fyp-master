import { useMemo } from "react";
import { Link } from "react-router-dom";

const parseVideoId = (video) => {
  if (video?.videoId) return String(video.videoId);

  const url = video?.url;
  if (!url) return "";

  try {
    const parsed = new URL(url);

    const watchId = parsed.searchParams.get("v");
    if (watchId) return String(watchId);

    if (parsed.hostname.includes("youtu.be")) {
      const parts = parsed.pathname.split("/").filter(Boolean);
      return parts[0] ? String(parts[0]) : "";
    }

    const embedMatch = parsed.pathname.match(/\/embed\/([^/?#]+)/);
    if (embedMatch?.[1]) return String(embedMatch[1]);

    return "";
  } catch {
    const s = String(url).trim();
    return s && /^[a-zA-Z0-9_-]{6,}$/.test(s) ? s : "";
  }
};

const VideoList = ({
  videos = [],
  onLoadMore,
  canLoadMore = false,
  loadingMore = false,
}) => {
  const safeVideos = useMemo(() => (Array.isArray(videos) ? videos : []), [videos]);

  return (
    <div className="space-y-4">
      {safeVideos.map((video, index) => {
        const videoId = parseVideoId(video);
        const key = videoId || video.url || index;
        const watchUrl = videoId ? `/watch/${videoId}` : video.url || "#";
        const isExternalOnly = !videoId;
        const title = video.title || "Educational Video Instruction";
        const channel = video.channel || "YouTube Instructor";
        const thumbnail = video.thumbnail;
        const score = video.score;
        const difficulty = video.difficulty;

        const CardContent = (
          <div className="flex flex-col gap-3">
            <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-100 bg-slate-50 relative group-hover:shadow-md transition">
              {thumbnail ? (
                <img
                  src={thumbnail}
                  alt={title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-slate-50">
                  <i className="bi bi-play-circle text-slate-300 bi-xl"></i>
                </div>
              )}
              {/* Play Button Overlay */}
              <div className="absolute inset-0 bg-slate-900/10 group-hover:bg-slate-900/25 flex items-center justify-center transition-all duration-300">
                <div className="h-10 w-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 opacity-0 group-hover:opacity-100 transition duration-300 text-blue-800">
                  <i className="bi bi-play-fill bi-md ml-0.5"></i>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <span className="rounded-md bg-red-50 border border-red-100 px-2 py-0.5 text-[8.5px] font-black uppercase tracking-widest text-red-650">
                  <i className="bi bi-youtube mr-1 text-red-600"></i>YouTube
                </span>
                
                {difficulty && (
                  <span className={`rounded-md px-2 py-0.5 text-[8.5px] font-black uppercase tracking-widest ${
                    difficulty === "Beginner" ? "bg-emerald-55/70 text-emerald-800 border border-emerald-100/60" :
                    difficulty === "Advanced" ? "bg-purple-55/70 text-purple-800 border border-purple-100/60" :
                    "bg-blue-55/70 text-blue-800 border border-blue-100/60"
                  }`}>
                    {difficulty}
                  </span>
                )}

                {score !== undefined && (
                  <span className="rounded-md bg-slate-50 border border-slate-100/80 px-2 py-0.5 text-[8.5px] font-black uppercase tracking-wider text-slate-600">
                    <i className="bi bi-graph-up-arrow mr-1 text-blue-700"></i>Score: {score}%
                  </span>
                )}
              </div>

              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest line-clamp-1">{channel}</span>
              
              <h3 className="line-clamp-2 text-xs sm:text-sm font-extrabold text-slate-800 group-hover:text-blue-850 leading-snug transition duration-200">
                {title}
              </h3>

              <div className="mt-2.5 flex items-center text-[10px] font-black text-blue-800 opacity-0 transform translate-y-1.5 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 uppercase tracking-widest">
                Watch Lesson
                <i className="bi bi-arrow-right-short ml-1 bi-md transition-transform group-hover:translate-x-0.5"></i>
              </div>
            </div>
          </div>
        );

        return isExternalOnly ? (
          <a
            key={key}
            href={watchUrl}
            target="_blank"
            rel="noreferrer"
            className="group block rounded-3xl border border-slate-200/80 bg-white p-4 transition-all duration-300 hover:border-blue-200/80 hover:bg-slate-50/20 hover:shadow-lg hover:shadow-slate-100/50"
          >
            {CardContent}
          </a>
        ) : (
          <Link
            key={key}
            to={watchUrl}
            className="group block rounded-3xl border border-slate-200/80 bg-white p-4 transition-all duration-300 hover:border-blue-200/80 hover:bg-slate-50/20 hover:shadow-lg hover:shadow-slate-100/50"
          >
            {CardContent}
          </Link>
        );
      })}

      {canLoadMore && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={loadingMore}
            className="w-full py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-950 text-white text-xs font-black uppercase tracking-widest shadow-md transition cursor-pointer active:scale-[0.98]"
          >
            {loadingMore ? (
              <span className="spinner-border spinner-border-sm animate-spin inline-block w-4 h-4 border-2 rounded-full border-t-transparent mr-1" role="status"></span>
            ) : (
              <>
                <i className="bi bi-chevron-double-down mr-1.5"></i>
                Load More Lessons
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default VideoList;
