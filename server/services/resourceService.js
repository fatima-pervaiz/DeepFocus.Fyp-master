// c:/Users/HP/Downloads/deepfocus/deepfocus/server/services/resourceService.js

import axios from 'axios';
import NodeCache from 'node-cache';

// In‑memory cache: 5 minutes default TTL
const cache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

/**
 * Fetch scholarly articles related to a query using the OpenAlex API.
 * Results are cached per query to avoid excessive external calls.
 */
export const fetchArticles = async (query) => {
  const cacheKey = `articles:${query}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  try {
    // OpenAlex works with URL‑encoded queries. Fetch a modest number of results.
    const url = `https://api.openalex.org/works?filter=title.search:${encodeURIComponent(query)}&per-page=10`;
    const response = await axios.get(url);
    const items = response.data?.results || [];
    const articles = items.map((item) => ({
      title: item.title,
      url: item.id, // OpenAlex work identifier (can be used as a stable URL)
      doi: item.doi,
      publisher: item.host_venue?.display_name || '',
      year: item.publication_year,
      abstract: item.abstract?.substring(0, 300) || '',
    }));
    cache.set(cacheKey, articles);
    return articles;
  } catch (err) {
    console.error('[resourceService] Failed to fetch articles:', err.message);
    return [];
  }
};

/**
 * Fetch online courses related to a query.
 * Currently returns mock data; can be swapped for a real provider (Coursera, Udemy, etc.).
 */
export const fetchCourses = async (query) => {
  const cacheKey = `courses:${query}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  // Placeholder implementation – return an empty list.
  // Replace with a real API call when a provider is decided.
  const courses = [];
  cache.set(cacheKey, courses);
  return courses;
};
