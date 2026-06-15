import { searchDuckDuckGoHtml } from "./ddgHtmlService.js";
import { searchWikipedia } from "./wikipediaService.js";
import { searchSerpApi } from "./serpApiService.js";
import { runWithFallback } from "./searchProviderFallback.js";
import { getHostname, cleanUrl } from "./contentUtils.js";


/* =========================================================
   TRUSTED EDUCATIONAL SOURCES
========================================================= */
const TRUSTED_SOURCES = [
  "developer.mozilla.org",
  "react.dev",
  "nodejs.org",
  "docs.python.org",
  "learn.microsoft.com",
  "tailwindcss.com",
  "mongodb.com",
  "freecodecamp.org",
  "geeksforgeeks.org",
  "w3schools.com",
  "dev.to",
  "medium.com",
  "hashnode.com",
  "web.dev",
  "nextjs.org",
  "vite.dev",
  "khanacademy.org",
  "cs50.harvard.edu",
  "ocw.mit.edu",
  "realpython.com",
  "programiz.com",
  "tutorialspoint.com",
  "javatpoint.com",
  "digitalocean.com",
  "css-tricks.com",
  "smashingmagazine.com",
  "javascript.info"
];

const clean = (v) =>
  v === undefined || v === null ? "" : String(v).trim();

/* =========================================================
   URL FILTERS
========================================================= */
const isSearchEngineDomain = (url) => {
  const h = getHostname(url);
  return ["google.com", "bing.com", "duckduckgo.com", "yahoo.com"]
    .some(d => h.includes(d));
};

const isBadPath = (url) => {
  try {
    const p = new URL(url).pathname.toLowerCase();
    return /\/(search|login|signup|cart|checkout)/.test(p);
  } catch {
    return true;
  }
};

/* =========================================================
   QUALITY CHECK
========================================================= */
const isEducationalUrl = (url, title) => {
  const t = (title || "").toLowerCase();
  const h = getHostname(url);

  const isTrusted = TRUSTED_SOURCES.some(s => h.includes(s));
  if (isTrusted) return true;

  const keywords = [
    "tutorial", "guide", "learn", "docs",
    "course", "how", "introduction", "basics"
  ];

  return keywords.some(k => t.includes(k));
};

/* =========================================================
   NORMALIZER
========================================================= */
const normalizeArticle = (item, provider) => {
  const title = clean(item?.title);
  const url = cleanUrl(item?.url || item?.link);

  if (!title || !url) return null;
  if (isSearchEngineDomain(url)) return null;
  if (isBadPath(url)) return null;

  return {
    type: "article",
    id: `${title}-${url}`,
    title,
    url,
    snippet: clean(item?.snippet),
    source: getHostname(url),
    provider,
  };
};

/* =========================================================
   DEDUPLICATION
========================================================= */
const deduplicate = (items) => {
  const seen = new Set();
  return items.filter((i) => {
    const key = cleanUrl(i.url).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

/* =========================================================
   CURATED HIGH-YIELD ARTICLES FALLBACK DATABASE
========================================================= */
const CURATED_ARTICLES = {
  react: [
    { title: "React Official Documentation & Guides", url: "https://react.dev/reference/react", snippet: "The official reference documentation for React APIs, components, Hooks, and guidelines.", source: "react.dev" },
    { title: "A Complete Guide to React Hooks", url: "https://dev.to/react/a-complete-guide-to-react-hooks", snippet: "Deep dive into useState, useEffect, useContext, and custom Hooks with code snippets.", source: "dev.to" },
    { title: "React State Management: Best Practices", url: "https://freecodecamp.org/news/react-state-management-best-practices", snippet: "Compare Redux, Context API, Zustand, and Recoil for managing states in complex React applications.", source: "freecodecamp.org" }
  ],
  docker: [
    { title: "Docker Official Get Started Documentation", url: "https://docs.docker.com/get-started/", snippet: "Build images, run containers, map ports, configure persistent volumes, and write compose files.", source: "docs.docker.com" },
    { title: "Docker Containers vs Virtual Machines", url: "https://www.digitalocean.com/community/tutorials/docker-containers-vs-virtual-machines", snippet: "Understand the core hypervisor differences, OS-level virtualization benefits, and container performance.", source: "digitalocean.com" }
  ],
  javascript: [
    { title: "MDN Web Docs: Modern JavaScript (ES6+)", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript", snippet: "Comprehensive reference guide for asynchronous programming, closures, promises, prototypes, and OOP.", source: "developer.mozilla.org" },
    { title: "JavaScript.info: The Modern JavaScript Tutorial", url: "https://javascript.info", snippet: "From intermediate fundamentals to advanced events, browser API calls, and functional programming.", source: "javascript.info" }
  ],
  python: [
    { title: "Python 3 Official Tutorial and Standard Library", url: "https://docs.python.org/3/tutorial/", snippet: "Introduction to syntax, control flow, lists, dictionaries, error handling, and class designs.", source: "docs.python.org" },
    { title: "Real Python: Intermediate & Advanced Python Guides", url: "https://realpython.com", snippet: "Excellent practical code tutorials covering decorators, generators, packaging, and data structures.", source: "realpython.com" }
  ],
  node: [
    { title: "Node.js Official Documentation & API Reference", url: "https://nodejs.org/en/docs/", snippet: "API specifications for fs operations, http servers, event loops, worker threads, and streams.", source: "nodejs.org" },
    { title: "Building a RESTful API with Node.js and Express", url: "https://medium.com/express-rest-api", snippet: "Best practices to design routes, middleware validations, controller layers, and JWT authentication.", source: "medium.com" }
  ],
  mongodb: [
    { title: "MongoDB Atlas Documentation & Integration Guide", url: "https://www.mongodb.com/docs/", snippet: "Configure collections, indexes, query aggregations, Mongoose models, and replica sets.", source: "mongodb.com" }
  ],
  sql: [
    { title: "W3Schools SQL Tutorial & Command Reference", url: "https://www.w3schools.com/sql/", snippet: "Interactive tutorials to master SELECT, JOINS, GROUP BY, subqueries, and transaction management.", source: "w3schools.com" }
  ],
  algorithms: [
    { title: "GeeksforGeeks: Data Structures & Algorithms Guide", url: "https://www.geeksforgeeks.org/data-structures/", snippet: "Sorts, binary trees, dynamic programming, graph algorithms, and complexity analysis.", source: "geeksforgeeks.org" }
  ]
};

/* =========================================================
   MAIN SEARCH
========================================================= */
export const searchArticles = async (query, options = {}) => {
  const q = clean(query);
  if (!q) return [];
  const qLower = q.toLowerCase();

  const limit = Math.max(30, options?.limit || 30);

  try {
    const results = [];

    // 1. Merge local high-yield fallback database if query matches keywords
    for (const [key, items] of Object.entries(CURATED_ARTICLES)) {
      if (qLower.includes(key)) {
        results.push(...items.map(item => ({ ...item, source: item.source || "Curated Guide" })));
      }
    }

    // 2. SERP primary (Google CSE). Only use fallbacks if SERP is empty/low.
    const primaryResults = await runWithFallback({
      query: q,
      primary: {
        name: "serpapi",
        fn: async (qq) => {
          const serp = await searchSerpApi(`${qq} documentation OR tutorial`, { limit: 10 });
          return Array.isArray(serp) ? serp : [];
        },
      },
      fallbacks: [
        {
          name: "ddg_html",
          fn: async (qq) => {
            const ddg = await searchDuckDuckGoHtml(`${qq} tutorial guide`, { maxResults: 80 });
            return Array.isArray(ddg) ? ddg : [];
          },
        },
        {
          name: "wikipedia",
          fn: async (qq) => {
            const wiki = await searchWikipedia(qq, { limit: 15 });
            return Array.isArray(wiki) ? wiki : [];
          },
        },
      ],
      minResults: 5,
      logPrefix: "[ArticleFallback]",
    });

    // Normalize sources into a consistent {source}
    results.push(
      ...primaryResults.map((r) => {
        const src = r?.source || r?.provider;
        return { ...r, source: src || "serp" };
      })
    );


    const normalized = results
      .map(r => normalizeArticle(r, r.source))
      .filter(Boolean);

    // PRIORITY: trusted first
    const trusted = normalized.filter(r =>
      TRUSTED_SOURCES.some(s => r.url.includes(s))
    );

    const others = normalized.filter(r => !trusted.includes(r));

    const final = deduplicate([...trusted, ...others]);

    return final.slice(0, limit);

  } catch (err) {
    console.error("[ArticleService] Error:", err?.message);
    return [];
  }
};