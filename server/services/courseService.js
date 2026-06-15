import { searchDuckDuckGoHtml } from "./ddgHtmlService.js";
import { searchSerpApi } from "./serpApiService.js";
import { runWithFallback } from "./searchProviderFallback.js";
import { getHostname, cleanUrl } from "./contentUtils.js";


const COURSE_PLATFORMS = {
  "freecodecamp.org": { name: "FreeCodeCamp", isFree: true },
  "khanacademy.org": { name: "Khan Academy", isFree: true },
  "ocw.mit.edu": { name: "MIT OCW", isFree: true },
  "cs50.harvard.edu": { name: "Harvard CS50", isFree: true },
  "udemy.com": { name: "Udemy", isFree: false },
  "coursera.org": { name: "Coursera", isFree: false },
  "edx.org": { name: "edX", isFree: false },
  "pluralsight.com": { name: "Pluralsight", isFree: false },
};

const clean = (v) =>
  v === undefined || v === null ? "" : String(v).trim();

/* =========================================================
   URL FILTERS (keep frontend safe: no internal routes)
========================================================= */
const isSearchEngineDomain = (url) => {
  const h = getHostname(url);
  return ["google.com", "bing.com", "duckduckgo.com", "yahoo.com"].some((d) =>
    h.includes(d)
  );
};

const isBadPath = (url) => {
  try {
    const p = new URL(url).pathname.toLowerCase();
    return /\/(search|login|signup|cart|checkout)/.test(p);
  } catch {
    return true;
  }
};

const isCourseIntent = (text) => {
  return /course|tutorial|class|bootcamp|lesson|certification/i.test(text);
};

const normalizeCourse = (item, query) => {
  const title = clean(item?.title);
  const url = cleanUrl(item?.url || item?.link);

  if (!title || !url) return null;
  if (isSearchEngineDomain(url)) return null;
  if (isBadPath(url)) return null;

  const host = getHostname(url);

  let platform = "Online Course";
  let isFree = null;

  for (const [domain, meta] of Object.entries(COURSE_PLATFORMS)) {
    if (host.includes(domain)) {
      platform = meta.name;
      isFree = meta.isFree;
    }
  }

  if (!isCourseIntent(title + url)) return null;

  return {
    type: "course",
    id: `${title}-${url}`,
    title,
    url,
    snippet: clean(item?.snippet),
    platform,
    isFree,
  };
};

const deduplicate = (arr) => {
  const seen = new Set();
  return arr.filter(i => {
    if (seen.has(i.url)) return false;
    seen.add(i.url);
    return true;
  });
};

/* =========================================================
   CURATED HIGH-YIELD COURSES FALLBACK DATABASE
========================================================= */
const CURATED_COURSES = {
  react: [
    { title: "React Front-To-Back: Comprehensive BootCamp", url: "https://www.freecodecamp.org/learn/front-end-development-libraries/react/", snippet: "Learn components, props, state, life-cycle methods, hooks, Context API, and deploy applications.", platform: "FreeCodeCamp", isFree: true },
    { title: "CS50's Mobile App Development with React Native", url: "https://cs50.harvard.edu/mobile/", snippet: "Harvard's deep dive into mobile app components, user interaction, states, Redux, and styling.", platform: "Harvard CS50", isFree: true }
  ],
  docker: [
    { title: "Docker & Containerization for Beginners", url: "https://www.freecodecamp.org/news/docker-crash-course-for-beginners/", snippet: "Build images, write Dockerfiles, manage networks, and coordinate docker-compose microservices.", platform: "FreeCodeCamp", isFree: true },
    { title: "Docker Container Orchestration & System Design", url: "https://www.coursera.org/learn/container-orchestration", snippet: "Scale container workloads, design architectures, run health checks, and manage volumes.", platform: "Coursera", isFree: false }
  ],
  javascript: [
    { title: "CS50's Web Programming with Python and JavaScript", url: "https://cs50.harvard.edu/web/", snippet: "Harvard's official curriculum to master frontend UI designs, DOM events, routing, and APIs.", platform: "Harvard CS50", isFree: true },
    { title: "JavaScript Algorithms and Data Structures", url: "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/", snippet: "Master programming paradigms, structures, functions, OOP, and unit testing.", platform: "FreeCodeCamp", isFree: true }
  ],
  python: [
    { title: "Python for Everybody Specialization", url: "https://www.coursera.org/specializations/python", snippet: "Master programming fundamentals, scrape web data, build SQL databases, and visualize reports.", platform: "Coursera", isFree: false },
    { title: "Introduction to Computer Science using Python", url: "https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/", snippet: "MIT's legendary introductory programming curriculum focusing on computational thinking.", platform: "MIT OCW", isFree: true }
  ],
  node: [
    { title: "Back End Development and APIs Certification", url: "https://www.freecodecamp.org/learn/back-end-development-and-apis/", snippet: "Build full stack servers, REST APIs, manage MongoDB collections, and secure routes.", platform: "FreeCodeCamp", isFree: true }
  ],
  algorithms: [
    { title: "Introduction to Algorithms (6.006)", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", snippet: "MIT's foundational course on sorting, binary search trees, hash tables, shortest paths, and dynamic programming.", platform: "MIT OCW", isFree: true }
  ]
};

/* =========================================================
   MAIN SEARCH
========================================================= */
export const searchCourses = async (query, options = {}) => {
  const q = clean(query);
  if (!q) return [];
  const qLower = q.toLowerCase();

  const limit = Math.max(30, options?.limit || 30);

  try {
    const results = [];

    // 1. Merge local high-yield fallback courses if query matches keywords
    for (const [key, items] of Object.entries(CURATED_COURSES)) {
      if (qLower.includes(key)) {
        results.push(...items.map(item => ({ ...item, type: "course" })));
      }
    }

    // SERP primary (Google CSE). Only use DDG if SERP is empty/low.
    const primaryResults = await runWithFallback({
      query: q,
      primary: {
        name: "serpapi",
        fn: async (qq) => {
          const serp = await searchSerpApi(`${qq} course OR tutorial`, { limit: 10 });
          return Array.isArray(serp) ? serp : [];
        },
      },
      fallbacks: [
        {
          name: "ddg_html",
          fn: async (qq) => {
            const ddg = await searchDuckDuckGoHtml(`${qq} full course`, { maxResults: 80 });
            return Array.isArray(ddg) ? ddg : [];
          },
        },
      ],
      minResults: 5,
      logPrefix: "[CourseFallback]",
    });

    // Normalize sources into a consistent {source}
    results.push(
      ...primaryResults.map((r) => {
        const src = r?.source || r?.provider;
        return { ...r, source: src || "serp" };
      })
    );


    const normalized = results
      .map(r => normalizeCourse(r, q))
      .filter(Boolean);

    return deduplicate(normalized).slice(0, limit);

  } catch (err) {
    console.error("[CourseService] Error:", err?.message);
    return [];
  }
};