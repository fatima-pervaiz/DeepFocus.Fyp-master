import { searchYouTube } from "../services/youtubeService.js";
import { searchArticles } from "../services/articleService.js";
import { searchCourses } from "../services/courseService.js";
import { getAIHelper, classifyDifficultyLocal } from "../services/aiService.js";
import { rankResults } from "../utils/ranker.js";
import SearchResult from "../models/SearchResult.js";
import SearchMeta from "../models/SearchMeta.js";
import SearchHistory from "../models/SearchHistory.js";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { isDbConnected } from "../config/db.js";
import { findMockUserById } from "../utils/mockDb.js";

// Helper to filter educational / study‑related content
const STUDY_KEYWORDS = [
  "tutorial", "course", "lecture", "learn", "study", "education", "science", "math", "history",
  "biology", "physics", "chemistry", "programming", "code", "coding", "developer", "engineering",
  "university", "school", "class", "concept", "explained", "introduction", "guide", "training",
  "academy", "syllabus", "exam", "preparation", "lesson", "how to", "crash course", "bootcamp",
  "textbook", "paper", "research", "scientific", "academic", "theory", "algorithm", "database",
  "structures", "web development", "software", "machine learning", "ai", "artificial intelligence",
  "deep learning", "neural network", "philosophy", "literature", "grammar", "vocabulary", "language",
  "algebra", "calculus", "geometry", "statistics", "data science", "physics", "chemical", "molecular",
  "anatomy", "physiology", "geography", "economics", "finance", "accounting", "sociology", "psychology"
];

const NON_STUDY_KEYWORDS = [
  "gaming", "gameplay", "lets play", "music video", "song", "movie trailer", "funny moments", "vlog",
  "prank", "makeup", "fashion", "comedy", "unboxing", "toy review", "cat video", "dog video", "cute",
  "parody", "reaction video", "challenge", "tiktok compilation", "fail compilation"
];

const isStudyContent = (item) => {
  if (!item) return false;
  const title = (item.title || "").toLowerCase();
  const snippet = (item.snippet || item.description || "").toLowerCase();

  // If it's a course or article, they are generally educational, but let's exclude obviously non-educational ones
  const containsNonStudy = NON_STUDY_KEYWORDS.some(word => title.includes(word));
  if (containsNonStudy) return false;

  // If it matches study keywords in title or snippet
  const matchesStudy = STUDY_KEYWORDS.some(word => title.includes(word) || snippet.includes(word));
  
  return matchesStudy;
};

// Helper to check user auth token inside search controller (non-blocking)
const getSoftUser = async (req) => {
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      const token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "deepfocus_jwt_secret_fallback");

      if (isDbConnected) {
        return await User.findById(decoded.id);
      } else {
        return findMockUserById(decoded.id);
      }
    } catch {
      return null;
    }
  }
  return null;
};

// TTL definitions in milliseconds
const TTL_YOUTUBE = 1 * 60 * 60 * 1000;      // 1 hour
const TTL_ARTICLES = 4 * 60 * 60 * 1000;     // 4 hours
const TTL_COURSES = 24 * 60 * 60 * 1000;    // 24 hours

const getTtlForSource = (source) => {
  if (source === "youtube") return TTL_YOUTUBE;
  if (source === "articles") return TTL_ARTICLES;
  return TTL_COURSES;
};

export const searchController = async (req, res, next) => {
  try {
    const q = req.query.q?.trim();
    if (!q) {
      return res.status(200).json({ videos: [], articles: [], courses: [] });
    }

    const queryLower = q.toLowerCase();
    const user = await getSoftUser(req);

    // If user is authenticated & database is connected, log search history asynchronously
    if (user && isDbConnected) {
      SearchHistory.create({ userId: user._id, query: q }).catch(err =>
        console.error("[SearchHistory] Failed to log history:", err.message)
      );
    }

    // ─── OFFLINE/NO-DB DIRECT SEARCH MODE ───
    if (!isDbConnected) {
      console.warn("⚠️ Offline/No-DB mode active: Crawling APIs directly bypassing cache...");

      const [youtubeRes, articlesRes, coursesRes] = await Promise.allSettled([
        searchYouTube(q, { limit: 15 }),
        searchArticles(q, { limit: 20 }),
        searchCourses(q, { limit: 20 })
      ]);

      const rawVideos = youtubeRes.status === "fulfilled" ? youtubeRes.value : [];
      const rawArticles = articlesRes.status === "fulfilled" ? articlesRes.value : [];
      const rawCourses = coursesRes.status === "fulfilled" ? coursesRes.value : [];

      // Filter to keep only study‑related content
      const filteredVideos = rawVideos.filter(isStudyContent);
      const filteredArticles = rawArticles.filter(isStudyContent);
      const filteredCourses = rawCourses.filter(isStudyContent);

      if (youtubeRes.status === "rejected") console.error("[DirectSearch] YouTube Failed:", youtubeRes.reason?.message || youtubeRes.reason);
      if (articlesRes.status === "rejected") console.error("[DirectSearch] Articles Failed:", articlesRes.reason?.message || articlesRes.reason);
      if (coursesRes.status === "rejected") console.error("[DirectSearch] Courses Failed:", coursesRes.reason?.message || coursesRes.reason);

      // Rank & Dynamic Difficulty classification
      const videos = rankResults(q, filteredVideos).map(v => ({ ...v, difficulty: classifyDifficultyLocal(v.title, v.snippet) }));
      let articles = rankResults(q, filteredArticles).map(a => ({ ...a, difficulty: classifyDifficultyLocal(a.title, a.snippet) }));
      const courses = rankResults(q, filteredCourses).map(c => ({ ...c, difficulty: classifyDifficultyLocal(c.title, c.snippet) }));

      // Filter out uninterested articles
      if (user && user.uninterestedArticles) {
        articles = articles.filter(a => !user.uninterestedArticles.includes(a.url));
      }

      // Invoke Deep AI Learning Assistant
      const aiDetails = await getAIHelper(q, videos, articles, courses);

      const totalCount = videos.length + articles.length + courses.length;
      if (totalCount === 0 && !aiDetails.isChat) {
        return res.status(404).json({
          status: "error",
          message: `No educational resources found for query "${q}"`,
          videos: [],
          articles: [],
          courses: []
        });
      }

      return res.status(200).json({
        videos,
        articles,
        courses,
        ai: aiDetails,
        demoMode: true
      });
    }

    // ─── ONLINE DATABASE CACHING SEARCH MODE ───
    const sources = ["youtube", "articles", "courses"];
    const fetchPromises = [];

    // Check caching metadata for each source
    for (const source of sources) {
      const meta = await SearchMeta.findOne({ query: queryLower, sourceType: source });
      const now = Date.now();
      const ttl = getTtlForSource(source);

      let needsFetch = true;

      if (meta) {
        const elapsed = now - new Date(meta.lastFetchedAt).getTime();
        if (elapsed < ttl) {
          needsFetch = false;
        }
      }

      if (needsFetch) {
        console.log(`[SearchCache] Cache EXPIRED or MISSING for query="${queryLower}" source="${source}"`);

        let promise;
        if (source === "youtube") {
          promise = searchYouTube(q, { limit: 25 })
            .then(res => ({ source, data: res, error: null }))
            .catch(err => ({ source, data: [], error: err.message }));
        } else if (source === "articles") {
          promise = searchArticles(q, { limit: 30 })
            .then(res => ({ source, data: res, error: null }))
            .catch(err => ({ source, data: [], error: err.message }));
        } else {
          promise = searchCourses(q, { limit: 30 })
            .then(res => ({ source, data: res, error: null }))
            .catch(err => ({ source, data: [], error: err.message }));
        }
        fetchPromises.push(promise);
      } else {
        console.log(`[SearchCache] Cache VALID for query="${queryLower}" source="${source}"`);
      }
    }

    // Resolve any pending API searches
    if (fetchPromises.length > 0) {
      const fetchResults = await Promise.all(fetchPromises);

      for (const fr of fetchResults) {
        const { source, data, error } = fr;
        const type = source === "youtube" ? "video" : (source === "articles" ? "article" : "course");

        if (error) {
          console.error(`[SearchOrchestrator] Fetch error for ${source}:`, error);
          continue;
        }

        // Filter fetched data to keep only study‑related content before ranking
        const filteredData = data.filter(isStudyContent);
        // Rank the newly fetched results before saving
        const rankedResults = rankResults(q, filteredData);

        // Delete old cache entries for this specific query and type
        await SearchResult.deleteMany({ query: queryLower, type });

        // Save newly fetched results to database SearchResult
        if (rankedResults.length > 0) {
          const docs = rankedResults.map(item => ({
            query: queryLower,
            type: item.type,
            title: item.title,
            url: item.url,
            snippet: item.snippet || item.description || "",
            source: item.source || "",
            channel: item.channel || "",
            thumbnail: item.thumbnail || "",
            videoId: item.videoId || "",
            platform: item.platform || "",
            isFree: item.isFree,
            score: item.score,
            views: item.views || 0,
            likeRatio: item.likeRatio || 0,
            publishedAt: item.publishedAt,
            fetchedAt: Date.now()
          }));
          await SearchResult.insertMany(docs);
        }

        // Upsert metadata record for the query and source
        await SearchMeta.findOneAndUpdate(
          { query: queryLower, sourceType: source },
          { lastFetchedAt: Date.now() },
          { upsert: true, new: true }
        );
      }
    }

    // Retrieve all results from database cache
    const cachedDocs = await SearchResult.find({ query: queryLower }).lean();

    // Map DB documents back to response arrays and calculate difficulty dynamically
    const results = cachedDocs.map(doc => ({
      ...doc,
      difficulty: classifyDifficultyLocal(doc.title, doc.snippet),
    }));

    // Filter by type
    const videos = results.filter(item => item.type === "video").sort((a, b) => b.score - a.score);
    let articles = results.filter(item => item.type === "article").sort((a, b) => b.score - a.score);
    const courses = results.filter(item => item.type === "course").sort((a, b) => b.score - a.score);

    // Filter out uninterested articles
    if (user && user.uninterestedArticles) {
      articles = articles.filter(a => !user.uninterestedArticles.includes(a.url));
    }

    // Invoke Deep AI Learning Assistant
    const aiDetails = await getAIHelper(q, videos, articles, courses);

    // If both cache and API returned nothing, throw structured error or return empty
    const totalCount = videos.length + articles.length + courses.length;
    if (totalCount === 0 && !aiDetails.isChat) {
      return res.status(404).json({
        status: "error",
        message: `No educational resources found for query "${q}"`,
        videos: [],
        articles: [],
        courses: []
      });
    }

    return res.status(200).json({
      videos,
      articles,
      courses,
      ai: aiDetails,
      demoMode: true
    });
  } catch (error) {
    console.error("[SearchController] Error:", error.message);
    next(error);
  }
};