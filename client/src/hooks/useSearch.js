import { useCallback, useState } from "react";
import { searchQuery } from "../services/api";

const INITIAL_VISIBLE_COUNT = 8;
const PAGE_INCREMENT = 8;

export default function useSearch() {
  const [query, setQuery] = useState("");
  const [allResults, setAllResults] = useState({ videos: [], articles: [], courses: [], ai: null });
  const [visibleCounts, setVisibleCounts] = useState({ videos: INITIAL_VISIBLE_COUNT, articles: INITIAL_VISIBLE_COUNT, courses: INITIAL_VISIBLE_COUNT });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const search = useCallback(async () => {
    if (!query.trim()) return;

    try {
      setLoading(true);
      setError("");
      
      // Reset visible counts for new search
      setVisibleCounts({
        videos: INITIAL_VISIBLE_COUNT,
        articles: INITIAL_VISIBLE_COUNT,
        courses: INITIAL_VISIBLE_COUNT,
      });

      const res = await searchQuery(query);

      // Save complete results set
      setAllResults({
        videos: Array.isArray(res.data?.videos) ? res.data.videos : [],
        articles: Array.isArray(res.data?.articles) ? res.data.articles : [],
        courses: Array.isArray(res.data?.courses) ? res.data.courses : [],
        ai: res.data?.ai || null,
      });

    } catch (err) {
      console.error("[useSearch] Error:", err);
      const msg = err.response?.data?.message || err.message || "Educational search failed. Please try again.";
      setError(msg);
      // Reset search results on error
      setAllResults({ videos: [], articles: [], courses: [], ai: null });
    } finally {
      setLoading(false);
    }
  }, [query]);

  // Load More functions (locally slice the cached backend response for zero-latency pagination)
  const loadMoreVideos = useCallback(() => {
    setVisibleCounts((prev) => ({
      ...prev,
      videos: prev.videos + PAGE_INCREMENT,
    }));
  }, []);

  const loadMoreArticles = useCallback(() => {
    setVisibleCounts((prev) => ({
      ...prev,
      articles: prev.articles + PAGE_INCREMENT,
    }));
  }, []);

  const loadMoreCourses = useCallback(() => {
    setVisibleCounts((prev) => ({
      ...prev,
      courses: prev.courses + PAGE_INCREMENT,
    }));
  }, []);

  // Compute sliced results to return to feed UI
  const results = {
    videos: allResults.videos.slice(0, visibleCounts.videos),
    articles: allResults.articles.slice(0, visibleCounts.articles),
    courses: allResults.courses.slice(0, visibleCounts.courses),
    ai: allResults.ai,
  };

  // Expose whether there is more data to load from the total cache pool
  const canLoadMore = {
    videos: visibleCounts.videos < allResults.videos.length,
    articles: visibleCounts.articles < allResults.articles.length,
    courses: visibleCounts.courses < allResults.courses.length,
  };

  return {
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
    totalCount: {
      videos: allResults.videos.length,
      articles: allResults.articles.length,
      courses: allResults.courses.length,
    }
  };
}