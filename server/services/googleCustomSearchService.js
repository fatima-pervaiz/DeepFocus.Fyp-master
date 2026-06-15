import axios from "axios";

import { cleanUrl } from "./contentUtils.js";

const clean = (v) => (v === undefined || v === null ? "" : String(v));

/**
 * Google Custom Search JSON API
 * Docs: https://developers.google.com/custom-search/v1/overview
 *
 * Required env:
 *  - GOOGLE_CSE_API_KEY
 *  - GOOGLE_CSE_CX
 */
export const searchGoogleCSE = async (query, options = {}) => {
  const q = clean(query).trim();
  if (!q) return [];

  const API_KEY = process.env.GOOGLE_CSE_API_KEY;
  const CX = process.env.GOOGLE_CSE_CX;

  if (!API_KEY || API_KEY === "undefined" || !CX || CX === "undefined") {
    // Intentionally silent-ish; caller will fallback to other providers.
    return [];
  }

  const page = Math.max(1, Number(options?.page) || 1);
  const limit = Math.max(1, Math.min(10, Number(options?.limit) || 10));
  const startIndex = (page - 1) * limit + 1; // Google uses 1-based start

  try {
    const res = await axios.get("https://www.googleapis.com/customsearch/v1", {
      timeout: 12000,
      params: {
        key: API_KEY,
        cx: CX,
        q,
        start: startIndex,
        num: limit,
        safe: "active",
        // Optional, but helps filter out very low-quality pages.
        // c2coff: "1",
      },
    });

    const items = Array.isArray(res?.data?.items) ? res.data.items : [];

    return items
      .map((it, idx) => {
        const title = clean(it?.title);
        const url = cleanUrl(clean(it?.link));
        const snippet = clean(it?.snippet);

        if (!title || !url) return null;

        // Normalize minimal shared fields; callers map into article/course schemas.
        return {
          title,
          url,
          snippet,
          source: "google_cse",
          _rankHint: 10 - idx, // better results earlier
        };
      })
      .filter(Boolean);
  } catch (err) {
    console.error("[googleCustomSearchService] Error:", {
      message: err?.response?.data?.error?.message || err?.message,
      status: err?.response?.status,
      query: q,
    });

    return [];
  }
};

