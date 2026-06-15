const HIGH_AUTHORITY_DOMAINS = [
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
  "khanacademy.org",
  "ocw.mit.edu",
  "cs50.harvard.edu",
  "wikipedia.org",
  "nextjs.org",
  "vite.dev",
  "docs.aws.amazon.com",
  "digitalocean.com",
  "javascript.info",
];

const MEDIUM_AUTHORITY_DOMAINS = [
  "medium.com",
  "dev.to",
  "hashnode.com",
  "github.com",
  "coursera.org",
  "edx.org",
  "udemy.com",
  "simplilearn.com",
  "pluralsight.com",
  "youtube.com",
];

const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "to", "for", "in", "on", "of", "with",
  "is", "are", "was", "were", "be", "been", "being", "how", "what", "why", "where",
  "when", "who", "which", "this", "that", "these", "those"
]);

// Helper to clean and parse domain authority
const getDomainAuthority = (url) => {
  if (!url) return 0.4;
  try {
    const hostname = new URL(url).hostname.replace(/^www\./i, "").toLowerCase();
    
    // Check .edu or .gov
    if (hostname.endsWith(".edu") || hostname.endsWith(".gov")) {
      return 1.0;
    }
    // Check high authority list
    if (HIGH_AUTHORITY_DOMAINS.some(d => hostname === d || hostname.endsWith(`.${d}`))) {
      return 1.0;
    }
    // Check medium authority list
    if (MEDIUM_AUTHORITY_DOMAINS.some(d => hostname === d || hostname.endsWith(`.${d}`))) {
      return 0.7;
    }
    return 0.4;
  } catch {
    return 0.4;
  }
};

// Helper to calculate keyword relevance score
const getKeywordRelevance = (query, title = "", description = "") => {
  const cleanQuery = query.toLowerCase().trim();
  const cleanTitle = title.toLowerCase();
  const cleanDesc = description.toLowerCase();

  if (!cleanQuery) return 0;

  // 1. Exact phrase match boosts
  if (cleanTitle.includes(cleanQuery)) return 1.0;
  if (cleanDesc.includes(cleanQuery)) return 0.8;

  // 2. Token overlap calculations
  const queryTokens = cleanQuery
    .split(/\s+/)
    .filter(t => t.length > 1 && !STOP_WORDS.has(t));
  
  if (queryTokens.length === 0) return 0.2;

  let titleMatches = 0;
  let descMatches = 0;

  queryTokens.forEach(token => {
    if (cleanTitle.includes(token)) titleMatches++;
    if (cleanDesc.includes(token)) descMatches++;
  });

  const titleOverlap = titleMatches / queryTokens.length;
  const descOverlap = descMatches / queryTokens.length;

  // Weighted relevance (70% title, 30% description)
  const score = (titleOverlap * 0.7) + (descOverlap * 0.3);
  return Math.min(1.0, Math.max(0.1, score));
};

// Helper to calculate recency score
const getRecencyScore = (publishedAt) => {
  if (!publishedAt) return 0.5; // neutral fallback
  try {
    const pubDate = new Date(publishedAt);
    if (isNaN(pubDate.getTime())) return 0.5;

    const diffMs = Date.now() - pubDate.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    // Exponential decay (newer gets higher score)
    // 365 days = ~0.37, 30 days = ~0.92, 1000 days = ~0.06
    const score = Math.exp(-diffDays / 365);
    return Math.min(1.0, Math.max(0.1, score));
  } catch {
    return 0.5;
  }
};

// Helper to normalize view count
const normalizeViews = (views) => {
  if (!views || views <= 0) return 0;
  // Logarithmic scale: 10^6 views or more maps to 1.0. log10(1) = 0, log10(10^6) = 6
  const score = Math.log10(views) / 6;
  return Math.min(1.0, Math.max(0.1, score));
};

// Helper to normalize like ratio
const normalizeLikeRatio = (likes, views) => {
  if (!likes || !views || views <= 0) return 0;
  const ratio = likes / views;
  // A 5% like ratio on YouTube is excellent, so we multiply by 20 to scale 5% ratio to 1.0
  const score = ratio * 20;
  return Math.min(1.0, score);
};

export const rankResults = (query, items) => {
  if (!Array.isArray(items)) return [];

  const scored = items.map(item => {
    let viewsScore = 0.5; // default fallback
    let likeRatioScore = 0.8; // default fallback
    let relevanceScore = 0.5;
    let recencyScore = 0.5;
    let authorityScore = 0.4;

    const title = item.title || "";
    const description = item.snippet || item.description || "";
    const url = item.url || "";
    const type = item.type || "";

    // 1. Category specific views & like ratio calculations
    if (type === "video") {
      viewsScore = normalizeViews(item.views || 0);
      likeRatioScore = normalizeLikeRatio(item.likes || 0, item.views || 0);
      recencyScore = getRecencyScore(item.publishedAt);
      authorityScore = 0.7; // YouTube general authority
    } else {
      // Articles / Courses
      authorityScore = getDomainAuthority(url);
      
      // If we happen to have views or ratings for courses, use them
      if (item.views) viewsScore = normalizeViews(item.views);
      if (item.likeRatio) likeRatioScore = item.likeRatio;
      
      // Parse recency from item meta if available
      if (item.publishedAt) {
        recencyScore = getRecencyScore(item.publishedAt);
      }
    }

    // 2. Keyword Relevance
    relevanceScore = getKeywordRelevance(query, title, description);

    // 3. Apply Score Weights
    // Formula: (views * 0.35) + (likeRatio * 0.15) + (keywordRelevance * 0.25) + (recencyScore * 0.15) + (domainAuthorityScore * 0.10)
    const finalScore = 
      (viewsScore * 0.35) +
      (likeRatioScore * 0.15) +
      (relevanceScore * 0.25) +
      (recencyScore * 0.15) +
      (authorityScore * 0.10);

    // Convert score to a percentage (0 - 100) rounded to 2 decimal places
    const percentageScore = parseFloat((finalScore * 100).toFixed(2));

    return {
      ...item,
      score: percentageScore,
      scoreDetails: {
        viewsScore: parseFloat((viewsScore * 100).toFixed(0)),
        likeRatioScore: parseFloat((likeRatioScore * 100).toFixed(0)),
        relevanceScore: parseFloat((relevanceScore * 100).toFixed(0)),
        recencyScore: parseFloat((recencyScore * 100).toFixed(0)),
        authorityScore: parseFloat((authorityScore * 100).toFixed(0)),
      }
    };
  });

  // Sort descending by score
  return scored.sort((a, b) => b.score - a.score);
};
