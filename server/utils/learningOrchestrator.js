import axios from "axios";

// Trusted platforms (per user prompt)
const TRUSTED_ARTICLE_SOURCES = [
  "geeksforgeeks.org",
  "w3schools.com",
  "freecodecamp.org",
  "developer.mozilla.org",
  "khanacademy.org",
  "tutorialspoint.com",
  "www.javatpoint.com",
  "javatpoint.com",
  "dev.to",
  "medium.com",
  "stackoverflow.com",
  "ibm.com",
  "www.ibm.com",
  "learn.microsoft.com",
  "microsoftlearn.microsoft.com",
  "aws.amazon.com",
  "docs.aws.amazon.com",
  "digitalocean.com",
  "www.digitalocean.com",
  "coursera.org",
  "blog.coursera.org",
  "simplilearn.com",
  "www.simplilearn.com",
];

const TRUSTED_COURSE_SOURCES = [
  "coursera.org",
  "edx.org",
  "udemy.com",
  "simplilearn.com",
  "khanacademy.org",
  "mit.edu",
  "ocw.mit.edu",
  "harvard.edu",
  "online-learning.harvard.edu",
  "stanford.edu",
  "online.stanford.edu",
  "futurelearn.com",
  "udacity.com",
  "aws.amazon.com",
  "explore.skillbuilder.aws",
  "skillsbuilder.aws",
  "learn.microsoft.com",
  "google.com",
  "cloudskillsboost.google",
  "cisco.com",
  "netacad.com",
  "digitalinnovation.one",
];

const parseUrl = (url) => {
  try {
    const u = new URL(url);
    return u;
  } catch {
    return null;
  }
};

const canonicalHostname = (hostname = "") => {
  return hostname.replace(/^www\./i, "").toLowerCase();
};

const matchesTrusted = (hostname, allowedList) => {
  const h = canonicalHostname(hostname);
  return allowedList.some((d) => {
    const dd = canonicalHostname(d);
    // Subdomain matching allowed for known doc subdomains.
    return h === dd || h.endsWith(`.${dd}`);
  });
};

const clean = (v) => (v === undefined || v === null ? "" : String(v));

const normalizeScore = (score) => {
  const n = Number(score);
  if (!Number.isFinite(n)) return 0;
  return n;
};

const tokenize = (q) =>
  clean(q)
    .toLowerCase()
    .split(/\s+/)
    .map((x) => x.trim())
    .filter(Boolean);

const platformPriority = (sourceType, hostname) => {
  const h = canonicalHostname(hostname);

  // Higher means better.
  // Must-have priorities from prompt.
  const is = (d) => h === canonicalHostname(d) || h.endsWith(`.${canonicalHostname(d)}`);

  if (sourceType === "article") {
    if (is("developer.mozilla.org")) return 100;
    if (is("geeksforgeeks.org")) return 90;
    if (is("freecodecamp.org")) return 85;
    if (is("khanacademy.org")) return 80;
    if (is("coursera.org")) return 70;
    if (is("edx.org")) return 70;
    if (is("learn.microsoft.com")) return 95;
    if (is("docs.aws.amazon.com")) return 92;
    if (is("w3schools.com")) return 75;
    return 60;
  }

  // course
  if (is("khanacademy.org")) return 95;
  if (is("coursera.org")) return 90;
  if (is("edx.org")) return 88;
  if (is("mit.edu") || is("ocw.mit.edu")) return 87;
  if (is("online-learning.harvard.edu")) return 86;
  if (is("online.stanford.edu")) return 86;
  if (is("futurelearn.com")) return 84;
  if (is("udemy.com")) return 75;
  if (is("udacity.com")) return 76;
  if (is("skillsbuilder.aws") || is("explore.skillbuilder.aws")) return 82;
  if (is("cloudskillsboost.google")) return 82;
  if (is("netacad.com")) return 80;
  if (is("simplilearn.com")) return 70;
  return 60;
};

// Best-effort: detect homepage-only learning pages; remove generic home.
const isHomepageLike = (u) => {
  const path = (u?.pathname || "").trim().toLowerCase();
  if (!path || path === "/") return true;
  if (path === "/en" || path === "/home" || path === "/about") return true;
  return false;
};

const looksLikeSearchOrSocial = (hostname, pathname) => {
  const h = canonicalHostname(hostname);
  const p = (pathname || "").toLowerCase();

  // Common patterns to exclude.
  const badPath = [
    "/search",
    "?q=",
    "/tag/",
    "/tags/",
    "/topics/",
    "/topic/",
    "/latest",
    "/new",
    "/hot",
    "/top",
    "/feed",
    "/feeds",
    "/popular",
  ];
  if (badPath.some((x) => p.includes(x))) return true;

  // Social/news pages often unhelpful.
  if (h === "dev.to" && p.startsWith("/t/")) return true;

  return false;
};

const buildNormalized = ({ type, it, url, source, score, query }) => {
  const title = clean(it?.title || it?.name);
  const snippet = clean(it?.snippet || it?.description || it?.summary || "");

  return {
    title,
    snippet,
    url,
    source: clean(source || ""),
    type,
    score: normalizeScore(score),
  };
};

const dedupeBy = (arr, keyFn) => {
  const seen = new Set();
  const out = [];
  for (const it of arr) {
    const k = keyFn(it);
    if (!k) continue;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(it);
  }
  return out;
};

const tryValidateLinks = async (items) => {
  // Best-effort: only filter obvious broken links.
  // To avoid heavy traffic, validate only up to N.
  const N = 25;
  const toCheck = items.slice(0, N);

  const checked = await Promise.all(
    toCheck.map(async (it) => {
      const u = parseUrl(it.url);
      if (!u) return { it, ok: false };

      // Avoid expensive validation for data-ish or unsafe.
      if (it.url.startsWith("javascript:")) return { it, ok: false };

      try {
        // HEAD may be blocked; GET with range not possible here, so use HEAD then fallback.
        const resp = await axios.head(it.url, {
          timeout: 6000,
          maxRedirects: 0,
          validateStatus: () => true,
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          },
        });

        const status = resp?.status;
        // treat 2xx/3xx as ok, but reject 4xx/5xx
        const ok = status >= 200 && status < 500; // allow 3xx without following
        return { it, ok };
      } catch {
        return { it, ok: false };
      }
    })
  );

  const okSet = new Set(checked.filter((x) => x.ok).map((x) => x.it.url));
  // Keep unchecked items as-is.
  return items.filter((it, idx) => (idx < N ? okSet.has(it.url) : true));
};

const filterTrustedAndClean = ({ query, items, type }) => {
  const qTokens = tokenize(query);
  const allowed = type === "article" ? TRUSTED_ARTICLE_SOURCES : TRUSTED_COURSE_SOURCES;

  const filtered = [];
  for (const it of items || []) {
    const url = clean(it?.url || it?.link);
    if (!url) continue;

    const u = parseUrl(url);
    if (!u) continue;

    const hostname = canonicalHostname(u.hostname);

    // Trusted source only.
    if (!matchesTrusted(hostname, allowed)) continue;

    // Remove homepage-only links.
    if (isHomepageLike(u)) {
      // allow if snippet/title looks strongly like a page (heuristic)
      const t = (it?.title || "").toLowerCase();
      const s = (it?.snippet || "").toLowerCase();
      const looksSpecific =
        /tutorial|guide|learn|course|curriculum|module|unit|chapter|introduction|overview|ref|reference|getting started|basics/.test(
          t + " " + s
        );
      if (!looksSpecific) continue;
    }

    if (looksLikeSearchOrSocial(hostname, u.pathname)) continue;

    const title = clean(it?.title || "");
    const snippet = clean(it?.snippet || "");

    // Spam/low quality heuristics
    if (/click here|subscribe|newsletter|advertis|sponsored|buy now|free trial|pricing/i.test(title + " " + snippet)) continue;

    // Ranking score: platform + title/snippet keyword match.
    const base = platformPriority(type, hostname);
    let score = base;

    const hay = (title + " " + snippet).toLowerCase();
    for (const tok of qTokens) {
      if (!tok || tok.length < 3) continue;
      if (title.toLowerCase().includes(tok)) score += 18;
      if (snippet.toLowerCase().includes(tok)) score += 8;
      if (hay.includes(tok)) score += 4;
    }

    if (/tutorial|guide|learn|overview|introduction|getting started|reference|documentation|course|module|unit|chapter/i.test(title + " " + snippet)) {
      score += 10;
    }

    const normalized = {
      title,
      snippet,
      url,
      source: it?.source || hostname,
      type,
      score,
      _host: hostname,
    };

    filtered.push(normalized);
  }

  // Dedupe
  const deduped = dedupeBy(filtered, (x) => `${x.type}:${x.url}`);

  // Ensure required structure and cap
  return deduped
    .filter((x) => x.title && x.url)
    .sort((a, b) => b.score - a.score);
};

export const runLearningOrchestrator = async ({ query, parallelResults }) => {
  const { articles = [], courses = [] } = parallelResults || {};

  const normalizedArticles = filterTrustedAndClean({ query, items: articles, type: "article" });
  const normalizedCourses = filterTrustedAndClean({ query, items: courses, type: "course" });

  const [validatedArticles, validatedCourses] = await Promise.all([
    tryValidateLinks(normalizedArticles),
    tryValidateLinks(normalizedCourses),
  ]);

  return {
    articles: validatedArticles.map((r) => ({
      title: r.title,
      snippet: r.snippet,
      url: r.url,
      source: r.source,
      type: "article",
      score: r.score,
    })),
    courses: validatedCourses.map((r) => ({
      title: r.title,
      snippet: r.snippet,
      url: r.url,
      source: r.source,
      type: "course",
      score: r.score,
    })),
  };
};

