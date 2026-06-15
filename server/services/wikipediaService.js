import axios from "axios";
import { cleanUrl, getHostname } from "./../services/contentUtils.js";

const clean = (v) => (v === undefined || v === null ? "" : String(v));

// Wikipedia REST API (no key): https://en.wikipedia.org/api/rest_v1/page/summary/{title}
// We use search to find relevant page titles.
export const searchWikipedia = async (query, options = {}) => {
  const q = clean(query).trim();
  if (!q) return [];

  const limit = Math.max(3, Math.min(10, Number(options?.limit) || 8));

  try {
    // Use MediaWiki opensearch for title+shortdesc
    const apiBase = "https://en.wikipedia.org/w/api.php";

    // 1) Get candidate titles
    const titlesRes = await axios.get(apiBase, {
      timeout: 12000,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 DeepFocus/1.0",
      },
      params: {
        action: "opensearch",
        search: q,
        limit,
        namespace: 0,
        format: "json",
      },
    });

    const titles = titlesRes?.data?.[1];
    const descriptions = titlesRes?.data?.[2];

    if (!Array.isArray(titles) || titles.length === 0) return [];

    // 2) Fetch summaries in parallel
    const summaries = await Promise.allSettled(
      titles.slice(0, limit).map(async (title, idx) => {
        try {
          const enc = encodeURIComponent(title);
          const r = await axios.get(
            `https://en.wikipedia.org/api/rest_v1/page/summary/${enc}`,
            { 
              timeout: 12000,
              headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 DeepFocus/1.0",
              },
            }
          );

          const pageTitle = clean(r?.data?.title || title);
          const extract = clean(r?.data?.extract || descriptions?.[idx] || "");
          const url = clean(r?.data?.content_urls?.desktop?.page || "");

          if (!pageTitle || !url) return null;

          // Educational filtering: prefer summary/extract
          if (extract.length < 40) {
            // Still allow but lower signal
            if (!extract) return null;
          }

          return {
            title: pageTitle,
            snippet: extract,
            url: cleanUrl(url),
            source: "wikipedia",
          };
        } catch (err) {
          console.error(`[wikipediaService] Failed to fetch "${title}":`, err?.message);
          return null;
        }
      })
    );

    return summaries
      .filter((x) => x.status === "fulfilled")
      .map((x) => x.value)
      .filter(Boolean);
  } catch (err) {
    console.error("[wikipediaService] Error:", {
      message: err?.message,
      status: err?.response?.status,
      query: q,
    });
    return [];
  }
};

