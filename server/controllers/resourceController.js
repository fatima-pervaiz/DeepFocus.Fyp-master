// c:/Users/HP/Downloads/deepfocus/deepfocus/server/controllers/resourceController.js
import { fetchArticles, fetchCourses } from '../services/resourceService.js';

// @desc   Search for articles & courses
// @route  GET /api/resources/search
// @access Public (can be changed to Private)
const searchResources = async (req, res, next) => {
  try {
    const query = req.query.q || 'development';
    const [articles, courses] = await Promise.all([
      fetchArticles(query),
      fetchCourses(query),
    ]);
    res.json({ query, articles, courses });
  } catch (error) {
    next(error);
  }
};

export { searchResources };
