import { useState } from "react";
import ResultFeed from "../components/ResultFeed";
import SidebarChatbot from "../components/SidebarChatbot";
import useSearch from "../hooks/useSearch";

const LoadingSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    <div className="h-10 bg-slate-200/60 rounded-xl w-2/5" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-[320px] bg-slate-100 rounded-[1.75rem]" />
      ))}
    </div>
  </div>
);

const ErrorCard = ({ message }) => (
  <div className="text-center rounded-[2rem] border border-red-100 bg-red-50/80 p-8 shadow-sm">
    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-650 border border-red-200">
      <i className="bi bi-exclamation-triangle-fill bi-md"></i>
    </div>
    <h3 className="text-base font-black text-red-700 mb-2 tracking-tight">
      Something went wrong
    </h3>
    <p className="text-xs font-semibold text-red-600/80">{message}</p>
  </div>
);

const EmptyState = () => (
  <div className="text-center py-16 px-4 border border-slate-200/60 rounded-[2.5rem] bg-white shadow-xl shadow-slate-100/50">
    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-800 to-indigo-600 text-white shadow-lg shadow-blue-800/15 animate-float">
      <i className="bi bi-search bi-lg"></i>
    </div>
    <h3 className="text-xl font-black text-slate-800 tracking-tight">
      Start Your Deep Search
    </h3>
    <p className="text-slate-400 mt-2.5 text-xs font-semibold max-w-sm mx-auto leading-relaxed">
      Discover videos, articles and structured learning paths — all in one unified search view.
    </p>

    <div className="flex flex-wrap justify-center gap-2 mt-6">
      {["React Hooks", "Docker", "Algorithms", "Machine Learning", "Next.js"].map(
        (tag) => (
          <span
            key={tag}
            className="rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-[10px] font-bold text-slate-650 hover:border-blue-200 hover:bg-blue-50/50 transition cursor-default shadow-sm"
          >
            {tag}
          </span>
        )
      )}
    </div>
  </div>
);

const SearchPage = () => {
  const {
    query,
    setQuery,
    results,
    loading,
    error,
    search,
    loadMoreVideos,
    loadMoreArticles,
    loadMoreCourses,
    canLoadMore,
    totalCount
  } = useSearch();

  const handleKeyDown = (e) => {
    if (e.key === "Enter") search();
  };

  const hasResults =
    results?.videos?.length > 0 ||
    results?.articles?.length > 0 ||
    results?.courses?.length > 0;

  return (
    <div className="min-h-screen relative pb-16">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-[8%] left-[3%] w-[400px] h-[400px] rounded-full bg-blue-300/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[12%] right-[5%] w-[500px] h-[500px] rounded-full bg-indigo-300/10 blur-[130px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">

        {/* HERO HEADER */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-700 mb-2.5">
            <i className="bi bi-stars mr-1"></i>Educational Search Engine
          </p>
          <h1 className="text-4xl font-black text-slate-800 tracking-tight leading-none">
            DeepFocus Search
          </h1>
          <p className="text-slate-400 mt-2 text-xs font-semibold leading-relaxed">
            Unified search powered by intelligent ranking & AI learning paths.
          </p>
        </div>

        {/* PREMIUM SEARCH BAR */}
        <div className="max-w-3xl mx-auto mb-10">
          <div className="flex gap-3 rounded-[2rem] border border-slate-200/80 bg-white p-2.5 shadow-xl shadow-slate-100/50 transition hover:shadow-2xl">
            <div className="relative flex-1">
              <i className="bi bi-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search topics like React Hooks, Docker, Algorithms..."
                className="w-full h-12 pl-11 pr-4 bg-transparent outline-none text-slate-800 text-sm font-semibold placeholder:text-slate-400/80"
              />
            </div>

            <button
              onClick={search}
              disabled={loading || !query.trim()}
              className="h-12 px-7 rounded-[1.25rem] bg-gradient-to-r from-blue-800 to-blue-600 hover:from-blue-900 hover:to-blue-700 text-white font-black text-xs uppercase tracking-wider transition active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-2 shadow-lg shadow-blue-800/15"
            >
              {loading ? (
                <>
                  <span className="animate-spin inline-block w-3.5 h-3.5 border-2 rounded-full border-t-transparent border-white/70"></span>
                  Searching
                </>
              ) : (
                <>
                  <i className="bi bi-arrow-right-short bi-md leading-none"></i>
                  Search
                </>
              )}
            </button>
          </div>
        </div>

        {/* WIDER PAGE LAYOUT FOR CONTENT */}
        <div className="w-full">
          {loading ? (
            <LoadingSkeleton />
          ) : error ? (
            <ErrorCard message={error} />
          ) : !hasResults ? (
            <EmptyState />
          ) : (
            <ResultFeed
              results={results}
              onLoadMoreVideos={loadMoreVideos}
              onLoadMoreArticles={loadMoreArticles}
              onLoadMoreCourses={loadMoreCourses}
              canLoadMore={canLoadMore}
              totalCount={totalCount.videos + totalCount.articles + totalCount.courses}
            />
          )}
        </div>

        {/* FLOATING CHATBOT WIDGET */}
        <SidebarChatbot />

      </div>
    </div>
  );
};

export default SearchPage;