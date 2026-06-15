import axios from "axios";
import { cleanUrl } from "./contentUtils.js";

const clean = (v) => (v === undefined || v === null ? "" : String(v));

const decodeDuckDuckGoRedirect = (href) => {
  const raw = clean(href);
  if (!raw) return "";

  try {
    const u = new URL(raw, "https://duckduckgo.com");
    const uddg = u.searchParams.get("uddg");
    if (uddg) return cleanUrl(decodeURIComponent(uddg));
    return cleanUrl(u.toString());
  } catch {
    return cleanUrl(raw);
  }
};

const stripTags = (html) => {
  const raw = clean(html);
  if (!raw) return "";
  return raw.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
};

const extractSnippet = (blockHtml) => {
  const raw = clean(blockHtml);
  if (!raw) return "";

  const snippetRe = /<a[^>]+class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/a>/i;
  const m1 = snippetRe.exec(raw);
  if (m1?.[1]) return stripTags(m1[1]);

  const snippetRe2 = /<div[^>]+class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/div>/i;
  const m2 = snippetRe2.exec(raw);
  if (m2?.[1]) return stripTags(m2[1]);

  return "";
};

export const searchDuckDuckGoHtml = async (query, options = {}) => {
  const q = clean(query).trim();
  if (!q) return [];

  const maxResults = Math.max(1, Math.min(60, Number(options?.maxResults) || 40));

  try {
    const res = await axios.get("https://duckduckgo.com/html/", {
      timeout: 12000,
      proxy: false,
      maxRedirects: 5,
      params: { q },
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
    });

    const html = clean(res?.data);
    if (!html) return [];

    const items = [];

    const blockRe = /<div[^>]+class="[^"]*result__body[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/gi;
    let bm;
    while ((bm = blockRe.exec(html)) && items.length < maxResults) {
      const block = bm[1];
      const aRe = /<a[^>]+class="[^"]*(result__a|result-link)[^"]*"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i;
      const am = aRe.exec(block);
      if (!am) continue;

      const href = am[2];
      const titleHtml = am[3];
      const url = decodeDuckDuckGoRedirect(href);
      const title = stripTags(titleHtml);
      const snippet = extractSnippet(block);

      if (!url || !title) continue;

      items.push({
        type: "link",
        title,
        url,
        snippet,
        provider: "ddg",
      });
    }

    if (items.length === 0) {
      const linkRe = /<a[^>]+class="[^"]*(result__a|result-link)[^"]*"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
      let m;
      while ((m = linkRe.exec(html)) && items.length < maxResults) {
        const url = decodeDuckDuckGoRedirect(m[2]);
        const title = stripTags(m[3]);
        if (!url || !title) continue;
        items.push({ type: "link", title, url, snippet: "", provider: "ddg" });
      }
    }

    return items;
  } catch {
    return [];
  }
};
