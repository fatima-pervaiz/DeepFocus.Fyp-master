import { searchYouTube } from "./youtubeService.js";
import { searchArticles } from "./articleService.js";
import { searchCourses } from "./courseService.js";

/**
 * CENTRAL SEARCH ORCHESTRATOR
 * This is the heart of your system
 */
export const unifiedSearch = async (query) => {
  const q = query?.trim();
  if (!q) {
    return { videos: [], articles: [], courses: [] };
  }

  try {
    const [videos, articles, courses] = await Promise.all([
      searchYouTube(q, { limit: 25 }),
      searchArticles(q, { limit: 30 }),
      searchCourses(q, { limit: 30 }),
    ]);

    return {
      videos: videos || [],
      articles: articles || [],
      courses: courses || [],
    };
  } catch (err) {
    console.error("[SearchOrchestrator] Error:", err?.message);

    return {
      videos: [],
      articles: [],
      courses: [],
    };
  }
};