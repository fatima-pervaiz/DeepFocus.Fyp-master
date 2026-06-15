import { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

const ArticlePage = () => {
  const { articleId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [copied, setCopied] = useState(false);

  const stateArticle = useMemo(() => location.state?.article || null, [location.state]);

  const article =
    stateArticle || {
      title: "Article Title",
      source: "Unknown Source",
      url: "https://example.com",
      snippet:
        "This is a preview of the article content. Replace with full API content later.",
      outline: [],
    };

  const outline =
    Array.isArray(article.outline) && article.outline.length
      ? article.outline
      : ["Overview", "Key Concepts", "Detailed Explanation", "Practical Insights", "Summary"];

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(article.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen pb-16 relative">
      {/* Decorative gradients */}
      <div className="absolute top-[10%] left-[5%] w-[400px] h-[400px] rounded-full bg-blue-300/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[5%] w-[500px] h-[500px] rounded-full bg-indigo-300/10 blur-[130px] pointer-events-none"></div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
        
        {/* Header Hero Area */}
        <div className="rounded-[2.5rem] border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xl shadow-slate-100/50 mb-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-800 to-indigo-600"></div>

          <button
            onClick={() => navigate(-1)}
            className="mb-6 rounded-xl border border-slate-250/60 bg-slate-50 hover:bg-slate-100 px-4 py-2 text-xs font-black uppercase tracking-wider text-slate-700 transition cursor-pointer active:scale-[0.97] inline-flex items-center gap-2"
          >
            <i className="bi bi-arrow-left-short bi-md leading-none"></i>
            Back to search
          </button>

          <div className="flex items-center gap-2 mb-3">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-700 bg-blue-50 border border-blue-100/60 px-3 py-1 rounded-md">
              {article.source}
            </span>
            {articleId && (
              <span className="text-[10px] text-slate-400 font-extrabold tracking-widest uppercase">
                ID: {articleId}
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-black leading-tight text-slate-800 tracking-tight">{article.title}</h1>
          <p className="mt-4 max-w-4xl text-xs sm:text-sm font-semibold text-slate-550 leading-relaxed">{article.snippet}</p>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <a
              href={article.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl bg-blue-850 hover:bg-blue-900 text-white text-xs font-black uppercase tracking-widest px-6 py-3 shadow-md shadow-blue-800/10 transition inline-flex items-center gap-1.5 cursor-pointer active:scale-[0.97]"
            >
              <i className="bi bi-box-arrow-up-right"></i>
              Visit Source
            </a>

            <button
              onClick={handleCopyLink}
              className="rounded-xl border border-slate-250/60 bg-slate-50 hover:bg-slate-150 px-5 py-3 text-xs font-black uppercase tracking-widest text-slate-700 transition cursor-pointer active:scale-[0.97] inline-flex items-center gap-1.5"
            >
              <i className={`bi ${copied ? "bi-check2-circle text-emerald-600" : "bi-link-45deg"}`}></i>
              {copied ? "Copied!" : "Copy Link"}
            </button>
          </div>
        </div>

        {/* Dual Layout Content Area */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px] items-start">
          
          <div className="space-y-6">
            <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-xs font-black uppercase tracking-widest text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                <i className="bi bi-justify-left text-blue-700"></i>Overview
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-slate-650 leading-relaxed">{article.snippet}</p>
            </div>

            {outline.map((section, idx) => (
              <div
                key={section}
                className="rounded-[2rem] border border-slate-200/85 bg-white p-6 shadow-sm transition duration-200 hover:border-blue-200"
              >
                <h2 className="mb-4 text-xs font-black uppercase tracking-widest text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-50 border border-blue-100 text-blue-800 text-[10px] font-black">{idx + 1}</span>
                  {section}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-slate-655 leading-relaxed">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                </p>
              </div>
            ))}
          </div>

          {/* Sidebar outline navigator */}
          <aside className="lg:sticky lg:top-28">
            <div className="rounded-[2rem] border border-slate-200/80 bg-white shadow-xl shadow-slate-100/50 overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-800 to-indigo-600"></div>

              <div className="border-b border-slate-150/70 p-5">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-850 flex items-center gap-2">
                  <i className="bi bi-list-stars text-blue-700"></i>Article Outline
                </h3>
                <p className="mt-1 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Structured reading flow</p>
              </div>

              <div className="max-h-[50vh] space-y-2 overflow-y-auto p-4 custom-scrollbar bg-slate-50/20">
                {outline.map((section, idx) => (
                  <div key={section} className="rounded-xl border border-slate-200/60 bg-white p-3 text-xs font-bold text-slate-700 flex items-center gap-2 hover:border-blue-100 transition shadow-inner shadow-slate-100/20">
                    <span className="text-[10px] text-blue-800 font-black">{idx + 1}.</span>
                    <span className="truncate">{section}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 border-t border-slate-150/70 p-5 bg-white">
                <a
                  href={article.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-xl bg-blue-850 hover:bg-blue-900 px-4 py-3 text-center text-xs font-black uppercase tracking-widest text-white shadow-md shadow-blue-800/10 transition cursor-pointer active:scale-[0.97]"
                >
                  Visit Full Text
                </a>

                <button
                  onClick={handleCopyLink}
                  className="w-full rounded-xl border border-slate-250/60 bg-slate-50 hover:bg-slate-150 px-4 py-3 text-center text-xs font-black uppercase tracking-widest text-slate-700 transition cursor-pointer active:scale-[0.97] inline-flex items-center justify-center gap-1"
                >
                  <i className={`bi ${copied ? "bi-check2-circle text-emerald-600" : "bi-link-45deg"}`}></i>
                  {copied ? "Link Copied!" : "Copy Link"}
                </button>
              </div>
            </div>
          </aside>
          
        </div>

      </div>
    </div>
  );
};

export default ArticlePage;
