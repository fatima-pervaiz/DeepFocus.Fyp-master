import { searchYouTube } from "./youtubeService.js";
import { searchArticles } from "./articleService.js";
import { searchCourses } from "./courseService.js";

import { analyzeIntent } from "../utils/intentAnalyzer.js";
import { rewriteQuery } from "../utils/queryRewriter.js";
import { rankResults } from "../utils/ranker.js";

export const searchEngine = async (query) => {
  try {
    const intent = analyzeIntent(query);
    const optimizedQuery = rewriteQuery(query, intent);

    // ===============================
    // PARALLEL FETCH (correct)
    // ===============================
    const [youtube, articles, courses] = await Promise.all([
      searchYouTube(optimizedQuery),
      searchArticles(optimizedQuery),
      searchCourses(optimizedQuery),
    ]);

    // ===============================
    // CATEGORY-AWARE RANKING
    // ===============================
    const rankedVideos = rankResults(query, youtube || [], intent, "video");
    const rankedArticles = rankResults(query, articles || [], intent, "article");
    const rankedCourses = rankResults(query, courses || [], intent, "course");

    // ===============================
    // FINAL STRUCTURED RESPONSE
    // ===============================
    return {
      success: true,
      originalQuery: query,
      optimizedQuery,
      intent,

      sources: {
        youtube: rankedVideos.length,
        articles: rankedArticles.length,
        courses: rankedCourses.length,
      },

      results: {
        videos: rankedVideos,
        articles: rankedArticles,
        courses: rankedCourses,
      },
    };
  } catch (error) {
    console.error("[searchEngine] Error:", error?.message || error);

    return {
      success: false,
      originalQuery: query,
      optimizedQuery: query,
      intent: {},
      sources: {
        youtube: 0,
        articles: 0,
        courses: 0,
      },
      results: {
        videos: [],
        articles: [],
        courses: [],
      },
    };
  }
};