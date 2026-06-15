const clean = (v) => (v === undefined || v === null ? "" : String(v));

const isProbablyEducational = ({ title, snippet, url, source }) => {
  const t = clean(title).toLowerCase();
  const s = clean(snippet).toLowerCase();
  const u = clean(url).toLowerCase();

  // Exclude obvious non-educational categories by heuristic.
  // (Conservative to avoid removing legitimate academic pages.)
  const bad = [
    "facebook",
    "twitter",
    "instagram",
    "reddit",
    "tiktok",
    "youtube.com/watch",
    "soundcloud",
    "/ads",
    "doubleclick",
  ];
  if (bad.some((x) => u.includes(x))) return false;

  // Avoid obvious social/marketing pages.
  const badTitle = ["login", "sign up", "subscribe", "buy", "shop", "pricing"];
  if (badTitle.some((x) => t.includes(x))) return false;

  // Require some text signal
  if (clean(t).length < 3) return false;
  if (clean(s).length < 40 && source === "duckduckgo") {
    // DDG snippets can be short; require at least some detail
    return false;
  }

  // Very low-quality redirects/search pages
  if (u.includes("/search?")) return false;

  return true;
};

const normalizeForDedupe = (x) => {
  const title = clean(x.title).trim().toLowerCase();
  const url = clean(x.url).trim().toLowerCase();
  return `${title}::${url}`;
};

export const dedupeNormalizeAndFilter = ({ query, items }) => {
  const q = clean(query).toLowerCase().trim();

  const seen = new Set();
  const out = [];

  for (const it of items || []) {
    if (!it) continue;

    const title = clean(it.title).trim();
    const snippet = clean(it.snippet).replace(/\s+/g, " ").trim();
    const url = clean(it.url).trim();
    const source = (it.source || "").toString().trim().toLowerCase();

    if (!title || !url || !snippet) continue;

    const norm = normalizeForDedupe({ title, url });
    if (seen.has(norm)) continue;

    if (!isProbablyEducational({ title, snippet, url, source })) continue;

    // Remove results that don't relate at all (very conservative)
    if (q && !title.toLowerCase().includes(q) && !snippet.toLowerCase().includes(q)) {
      // allow Wikipedia a bit more lenient by not filtering too harshly
      if (source !== "wikipedia") continue;
    }

    seen.add(norm);
    out.push({ title, snippet, url, source });
  }

  return out;
};

