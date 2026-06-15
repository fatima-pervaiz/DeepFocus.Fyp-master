// Simple in-memory + sessionStorage cache for search results.
// Also hosts the client-side result normalization used by UI.

const CACHE_PREFIX = "deepfocus.search.cache.v2";

const safeJsonParse = (s) => {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
};

export const getCache = (query) => {
  const q = String(query || "").trim();
  if (!q) return null;

  // Try memory first
  if (typeof window !== "undefined") {
    const memKey = `${CACHE_PREFIX}:mem:${q}`;
    const memVal = window.sessionStorage?.getItem(memKey);
    if (memVal) {
      const parsed = safeJsonParse(memVal);
      if (parsed && (parsed.videos || parsed.articles || parsed.courses)) return parsed;
    }
  }

  // Fallback: check sessionStorage generic
  if (typeof window !== "undefined") {
    const storageKey = `${CACHE_PREFIX}:${encodeURIComponent(q)}`;
    const stored = safeJsonParse(window.sessionStorage?.getItem(storageKey));
    if (stored) return stored;
  }

  return null;
};

export const setCache = (query, value) => {
  const q = String(query || "").trim();
  if (!q) return;
  if (typeof window === "undefined") return;

  const normalized = normalizeResults(value);

  const storageKey = `${CACHE_PREFIX}:${encodeURIComponent(q)}`;
  const memKey = `${CACHE_PREFIX}:mem:${q}`;

  try {
    window.sessionStorage?.setItem(storageKey, JSON.stringify(normalized));
    window.sessionStorage?.setItem(memKey, JSON.stringify(normalized));
  } catch {
    // ignore quota errors
  }
};

// UI normalization (keeps contract stable even if backend changes shape)
export const normalizeResults = (data) => {
  if (!data) return { videos: [], articles: [], courses: [] };

  // Expected backend format
  if (
    Object.prototype.hasOwnProperty.call(data, "videos") ||
    Object.prototype.hasOwnProperty.call(data, "articles") ||
    Object.prototype.hasOwnProperty.call(data, "courses")
  ) {
    return {
      videos: Array.isArray(data.videos) ? data.videos : [],
      articles: Array.isArray(data.articles) ? data.articles : [],
      courses: Array.isArray(data.courses) ? data.courses : [],
    };
  }

  // Alternative: array with type
  if (Array.isArray(data)) {
    return {
      videos: data.filter((r) => r?.type === "video"),
      articles: data.filter((r) => r?.type === "article"),
      courses: data.filter((r) => r?.type === "course"),
    };
  }

  return { videos: [], articles: [], courses: [] };
};

