import { searchArticles } from "../services/articleService.js";
import { searchCourses } from "../services/courseService.js";
import { runLearningOrchestrator } from "../utils/learningOrchestrator.js";

// Strict FYP output contract:
// { videos: [], articles: [], courses: [] }
export const learnSearch = async (req, res) => {
  try {
    const query = (req.query.q ?? "").toString().trim();
    if (!query) return res.status(400).json({ videos: [], articles: [], courses: [] });

    const TARGET_LIMIT = 25;

    // Parallel fetch across article/course services.
    const [articles, courses] = await Promise.all([
      searchArticles(query, { page: 1, limit: TARGET_LIMIT }),
      searchCourses(query, { page: 1, limit: TARGET_LIMIT }),
    ]);

    const orchestrated = await runLearningOrchestrator({
      query,
      parallelResults: { articles, courses },
    });

    return res.status(200).json({
      videos: [],
      articles: orchestrated.articles || [],
      courses: orchestrated.courses || [],
    });
  } catch (err) {
    console.error("[learnSearch] error:", err?.message || err);
    return res.status(500).json({ videos: [], articles: [], courses: [] });
  }
};




