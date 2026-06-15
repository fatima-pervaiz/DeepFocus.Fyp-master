import axios from "axios";

import { cleanUrl } from "./contentUtils.js";

const clean = (v) => (v === undefined || v === null ? "" : String(v));

// DuckDuckGo Instant Answer API (no key):
// https://api.duckduckgo.com/?q=...&format=json&pretty=1&no_redirect=1
// This is not a strict "instant answer" only endpoint; it returns related topics too.
export const searchDuckDuckGo = async (query, options = {}) => {
  const q = clean(query).trim();
  if (!q) return [];

  const limit = Math.max(3, Math.min(10, Number(options?.limit) || 8));

  try {
    const res = await axios.get("https://api.duckduckgo.com/", {
      timeout: 12000,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      params: {
        q,
        format: "json",
        no_redirect: 1,
        no_html: 1,
      },
    });

    const data = res?.data || {};

  const candidates = [];

  // 1) Abstract as best signal
  const abstractText = clean(data?.AbstractText || "");
  const abstractUrl = clean(data?.AbstractURL || "");
  const abstractTitle = clean(data?.Heading || "");

  if (abstractText && abstractUrl && abstractTitle) {
    candidates.push({
      title: abstractTitle,
      snippet: abstractText,
      url: cleanUrl(abstractUrl),
      source: "duckduckgo",
      _rankHint: 20,
    });
  }

  // 2) Related topics
  const related = Array.isArray(data?.RelatedTopics) ? data.RelatedTopics : [];
  const flatten = (arr) => {
    const out = [];
    for (const it of arr) {
      if (!it) continue;
      if (Array.isArray(it.Topics)) out.push(...flatten(it.Topics));
      else out.push(it);
    }
    return out;
  };

  const flat = flatten(related);
  for (const it of flat) {
    if (candidates.length >= limit) break;

    const title = clean(it?.Text || "");
    const url = clean(it?.FirstURL || it?.FirstUrl || "");
    const snippet = clean(it?.Text || "");

    if (!title || !url) continue;

    // Basic educational filter: avoid very short/irrelevant snippets
    if (snippet.length < 30) continue;

    candidates.push({
      title,
      snippet,
      url: cleanUrl(url),
      source: "duckduckgo",
      _rankHint: 8,
    });
  }

    return candidates.slice(0, limit);
  } catch (err) {
    console.error("[duckduckgoService] Error:", {
      message: err?.message,
      status: err?.response?.status,
      query: q,
    });
    return [];
  }
};

