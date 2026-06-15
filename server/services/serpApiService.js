import axios from "axios";

const clean = (v) => (v === undefined || v === null ? "" : String(v));

const hasSerpApiKey = () => {
  const key = process.env.SERPAPI_KEY;
  return !!key && key !== "undefined";
};

// SerpAPI Google Search endpoint
// https://serpapi.com/
// We'll use `engine=google` and `google_domain=google.com`
export const searchSerpApi = async (query, options = {}) => {
  const q = clean(query).trim();
  if (!q) return [];

  if (!hasSerpApiKey()) {
    console.warn("[serpApiService] Missing SERPAPI_KEY");
    return [];
  }

  const limit = Math.max(1, Math.min(20, Number(options?.limit) || 10));

  // SerpAPI uses `num` for number of results
  // We keep additional params minimal to reduce failures.
  const params = {
    engine: "google",
    q,
    api_key: process.env.SERPAPI_KEY,
    google_domain: "google.com",
    num: limit,
  };

  try {
    const res = await axios.get("https://serpapi.com/search", {
      timeout: 12000,
      params,
    });

    const data = res?.data || {};
    const organic = Array.isArray(data?.organic_results) ? data.organic_results : [];

    // Normalize to the same minimal shape current services expect:
    // { title, url, snippet, source, provider }
    return organic
      .map((r) => {
        const title = clean(r?.title);
        const url = clean(r?.link || r?.url);
        const snippet = clean(r?.snippet || r?.rich_snippet || "");
        if (!title || !url) return null;

        return {
          title,
          url,
          snippet,
          source: "serpapi",
          provider: "serpapi",
        };
      })
      .filter(Boolean);
  } catch (err) {
    console.error("[serpApiService] API Error:", {
      message: err?.response?.data?.error || err?.message,
      status: err?.response?.status,
      query: q,
    });
    return [];
  }
};

