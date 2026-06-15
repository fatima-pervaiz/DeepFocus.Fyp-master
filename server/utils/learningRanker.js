const clean = (v) => (v === undefined || v === null ? "" : String(v));

const tokenize = (q) => {
  const s = clean(q).toLowerCase();
  return s.split(/\s+/).map((x) => x.trim()).filter(Boolean).filter((w) => w.length >= 3);
};

export const rankLearningResults = ({ query, items }) => {
  const q = clean(query).toLowerCase().trim();
  const words = tokenize(query);

  const scored = (Array.isArray(items) ? items : []).map((item) => {
    const title = clean(item.title).toLowerCase();
    const snippet = clean(item.snippet).toLowerCase();
    const source = (item.source || "").toLowerCase();

    let score = 0;

    // Wikipedia highest priority
    if (source === "wikipedia") score += 70;
    if (source === "duckduckgo") score += 30;

    // Keyword match in title boosts
    if (q && title.includes(q)) score += 35;

    for (const w of words) {
      if (w && title.includes(w)) score += 10;
      if (w && snippet.includes(w)) score += 5;
    }

    // Snippet relevance contributes
    if (q && snippet.includes(q)) score += 18;

    // Penalize too-short/low-signal snippets
    if (clean(item.snippet).length < 60) score -= 10;

    // Small educational usefulness heuristic: if snippet has "learn" or "overview" etc.
    if (/overview|key concepts|introduction|learn|tutorial|guide/.test(clean(item.snippet).toLowerCase())) {
      score += 6;
    }

    return { ...item, score };
  });

  return scored.sort((a, b) => b.score - a.score);
};

