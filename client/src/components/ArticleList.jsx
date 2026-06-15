import { useMemo, useState } from "react";
import { api } from "../context/AuthContext";

const ArticleList = ({
  articles,
  onLoadMore,
  canLoadMore = false,
  loadingMore = false,
}) => {
  const [hiddenUrls, setHiddenUrls] = useState([]);

  const safeArticles = useMemo(() => {
    const raw = Array.isArray(articles) ? articles : [];
    return raw.filter(article => !hiddenUrls.includes(article.url));
  }, [articles, hiddenUrls]);

  return (
    <div className="space-y-4">
      {safeArticles.map((article, index) => {
        const articleId = article.id ?? index;
        const title = article.title || "Untitled Authority Article";
        const source = article.source || "Academic Source";
        const snippet = article.snippet || "";
        const url = article.url || "#";
        const score = article.score;
        const difficulty = article.difficulty;

        return (
          <a
            key={articleId}
            href={url}
            target="_blank"
            rel="noreferrer"
            className="group block rounded-3xl border border-slate-200/80 bg-white p-5 transition-all duration-300 hover:border-blue-200/80 hover:bg-slate-50/20 hover:shadow-lg hover:shadow-slate-100/50"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md bg-blue-50 border border-blue-100 px-2 py-0.5 text-[8.5px] font-black uppercase tracking-widest text-blue-800">
                    <i className="bi bi-journal-bookmark mr-1"></i>{source.split('.')[0]}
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
                  
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Direct Article</span>
                </div>

                <button
                  type="button"
                  title="Not interested in this article"
                  onClick={async (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    try {
                      setHiddenUrls(prev => [...prev, url]);
                      await api.post("/api/auth/uninterested-article", { url });
                    } catch (err) {
                      console.error("Failed to mark article as uninterested:", err.message);
                    }
                  }}
                  className="rounded-lg bg-slate-50 hover:bg-red-50 text-slate-450 hover:text-red-650 border border-slate-100 hover:border-red-150 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider transition cursor-pointer active:scale-95 inline-flex items-center gap-1 shadow-sm shrink-0"
                >
                  <i className="bi bi-eye-slash-fill"></i>
                  Not Interested
                </button>
              </div>
              
              <h3 className="line-clamp-2 text-xs sm:text-sm font-extrabold text-slate-800 group-hover:text-blue-850 leading-snug transition duration-200">
                {title}
              </h3>
              
              {snippet && (
                <p className="line-clamp-2 text-[11px] font-semibold text-slate-500 leading-relaxed">
                  {snippet}
                </p>
              )}

              <div className="mt-2.5 flex items-center text-[10px] font-black text-blue-800 opacity-0 transform translate-y-1.5 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 uppercase tracking-widest">
                Read Full Content
                <i className="bi bi-arrow-right-short ml-1 bi-md transition-transform group-hover:translate-x-0.5"></i>
              </div>
            </div>
          </a>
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
                Load More Articles
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default ArticleList;
