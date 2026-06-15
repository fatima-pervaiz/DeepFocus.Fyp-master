import { useNavigate, useParams } from "react-router-dom";

const WatchPage = () => {
  const { videoId } = useParams();
  const navigate = useNavigate();

  if (!videoId) {
    return (
      <div className="flex min-h-[calc(100vh-72px)] items-center justify-center px-4 relative">
        <div className="rounded-[2.5rem] border border-slate-200 bg-white p-10 text-center shadow-lg relative overflow-hidden max-w-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-655 border border-red-100">
            <i className="bi bi-exclamation-triangle-fill bi-md"></i>
          </div>
          <h2 className="text-lg font-black text-slate-800 tracking-tight leading-none">No video found</h2>
          <p className="mt-2 text-xs font-semibold text-slate-450 leading-relaxed">Return to search and select a video again.</p>
          <button
            onClick={() => navigate("/")}
            className="mt-5 w-full rounded-xl bg-blue-800 hover:bg-blue-900 text-white text-xs font-black uppercase tracking-widest py-3 transition cursor-pointer"
          >
            Go to Search
          </button>
        </div>
      </div>
    );
  }

  const extractYouTubeId = (input) => {
    if (!input) return "";
    const s = String(input).trim();
    if (!s) return "";

    // If it's already a raw id (most common)
    if (/^[a-zA-Z0-9_-]{6,}$/.test(s) && !s.includes("http")) return s;

    // Handle full URLs and embed URLs
    try {
      const u = new URL(s);
      // watch?v=...
      const v = u.searchParams.get("v");
      if (v) return v;

      // youtu.be/<id>
      if (u.hostname.includes("youtu.be")) {
        const parts = u.pathname.split("/").filter(Boolean);
        return parts[0] || "";
      }

      // youtube.com/embed/<id>
      const m = u.pathname.match(/\/embed\/([^/?#]+)/);
      if (m?.[1]) return m[1];

      return "";
    } catch {
      return "";
    }
  };

  const resolvedVideoId = extractYouTubeId(videoId);
  const embedUrl = resolvedVideoId
    ? `https://www.youtube.com/embed/${resolvedVideoId}?autoplay=1&controls=1&rel=0`
    : "";

  return (
    <div className="min-h-screen pb-16 relative">
      {/* Decorative background gradients */}
      <div className="absolute top-[10%] left-[5%] w-[400px] h-[400px] rounded-full bg-blue-300/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[5%] w-[500px] h-[500px] rounded-full bg-indigo-300/10 blur-[130px] pointer-events-none"></div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 rounded-xl border border-slate-250/60 bg-slate-50 hover:bg-slate-100 px-4 py-2 text-xs font-black uppercase tracking-wider text-slate-700 transition cursor-pointer active:scale-[0.97] inline-flex items-center gap-2"
        >
          <i className="bi bi-arrow-left-short bi-md leading-none"></i>
          Back to search
        </button>

        <div className="overflow-hidden rounded-[2.5rem] border border-slate-200/80 bg-white p-3 shadow-xl shadow-slate-100/50 sm:p-4 relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-800 to-indigo-600"></div>
          <div className="aspect-video w-full overflow-hidden rounded-[1.75rem] border border-slate-200 bg-slate-900 shadow-inner">
            {embedUrl ? (
              <iframe
                width="100%"
                height="100%"
                src={embedUrl}
                title="DeepFocus Player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            ) : (
              <div className="flex h-full min-h-60 items-center justify-center bg-slate-950 text-center">
                <div className="p-6">
                  <i className="bi bi-slash-circle text-red-500 bi-2xl block mb-3.5"></i>
                  <p className="px-4 text-xs font-black uppercase tracking-wider text-slate-400">
                    Video cannot be loaded due to invalid ID.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WatchPage;
