// Lightweight utilities for simple FYP-grade improvements.

export const cleanUrl = (inputUrl) => {
  if (!inputUrl) return "";
  let url = String(inputUrl).trim();
  if (!url) return "";

  // Force https if possible
  if (url.startsWith("http://")) url = url.replace(/^http:\/\//i, "https://");

  try {
    const u = new URL(url);

    // Remove common tracking params
    const paramsToRemove = [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "fbclid",
      "gclid",
      "ref",
      "spm",
      "igshid",
    ];

    for (const p of paramsToRemove) {
      u.searchParams.delete(p);
    }

    // Return without hash
    u.hash = "";

    return u.toString();
  } catch {
    return url;
  }
};

export const getHostname = (url) => {
  if (!url) return "";
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
};

export const matchesAnyDomain = (hostname, domainList) => {
  if (!hostname) return false;
  const h = hostname.toLowerCase();
  return domainList.some((d) => {
    const dd = String(d).toLowerCase();
    return h === dd || h.endsWith(`.${dd}`);
  });
};

export const makeArticleOutline = (query, title) => {
  const q = `${query || ""} ${title || ""}`.toLowerCase();

  const wantsExamples = /example|examples|sample|demo|practice/.test(q);
  const wantsCommonMistakes = /mistake|common|error|errors/.test(q);
  const wantsProject = /project|build|create|implement/.test(q);

  const base = [
    "Overview",
    "Key Concepts",
    "Step-by-step Explanation",
    wantsExamples ? "Examples & Demos" : "Common Scenarios",
    wantsCommonMistakes ? "Common Mistakes & Fixes" : "Best Practices",
    wantsProject ? "Mini Project / Next Steps" : "Practical Takeaways",
    "Summary",
  ];

  // Keep it small for UI
  return base.slice(0, 6);
};

export const makeCourseMeta = (query, url, title) => {
  const q = `${query || ""} ${title || ""}`.toLowerCase();
  const u = `${url || ""}`.toLowerCase();

  const platform = guessPlatform(url);
  const isFree = guessIsFree(url, q);

  let category = "Development";
  if (/data science|ml|machine learning|ai|artificial intelligence/.test(q)) category = "Data Science & AI";
  if (/design|ui|ux|figma/.test(q)) category = "Design";
  if (/cloud|aws|azure|gcp|devops/.test(q)) category = "Cloud & DevOps";
  if (/security|cyber/.test(q)) category = "Cybersecurity";

  let level = "Beginner";
  if (/advanced|expert|master|senior/.test(q) || /intermediate/.test(q)) level = "Intermediate";
  if (/beginner|intro|basics|fundamentals/.test(q)) level = "Beginner";
  if (/advanced|expert/.test(q)) level = "Advanced";

  const template = platformGuessTemplate(platform, isFree);

  // Provide a simple snippet
  const snippet = isFree
    ? `Free/open learning path for “${query}” from ${platform}.`
    : `Structured course path for “${query}” from ${platform}.`;

  return { platform, category, level, template, isFree, snippet };
};

const guessPlatform = (url) => {
  const u = (url || "").toLowerCase();
  if (u.includes("khanacademy.org")) return "Khan Academy";
  if (u.includes("w3schools.com")) return "W3Schools";
  if (u.includes("developer.mozilla.org")) return "MDN Web Docs";
  if (u.includes("freecodecamp.org")) return "freeCodeCamp";
  if (u.includes("geeksforgeeks.org")) return "GeeksforGeeks";
  if (u.includes("coursera.org")) return "Coursera";
  if (u.includes("edx.org")) return "edX";
  if (u.includes("udemy.com")) return "Udemy";
  if (u.includes("learntech")) return "Great Learning";
  if (u.includes("greatlearning.org") || u.includes("greatlearning.com")) return "Great Learning";
  if (u.includes("udacity.com")) return "Udacity";
  if (u.includes("mit.edu") || u.includes("ocw.mit.edu")) return "MIT (OCW)";
  return "Popular Courses";
};

const guessIsFree = (url, queryLower) => {
  const u = (url || "").toLowerCase();
  const freeSignals = ["free", "courses/free", "learn", "ocw", "khanacademy", "freecodecamp", "edx.org/", "coursera.org/learn" ];
  const isPlatformFree = /khanacademy|freecodecamp|ocw\.mit\.edu|wikipedia\.org|mozilla\.org/.test(u);
  if (isPlatformFree) return true;
  if (/audit|free trial/.test(u)) return true;
  if (freeSignals.some((s) => u.includes(s))) return true;
  if (/free/.test(queryLower)) return true;
  return false;
};

const platformGuessTemplate = (platform, isFree) => {
  if (platform === "Khan Academy") return "Khan Academy";
  if (platform === "freeCodeCamp") return "freeCodeCamp";
  if (platform.includes("MIT")) return "MIT OCW";
  if (platform.includes("Coursera")) return "Coursera";
  if (platform.includes("edX")) return "edX";
  if (platform.includes("Udemy")) return "Udemy";
  if (isFree) return "Free/Open";
  return "Udemy-like";
};

