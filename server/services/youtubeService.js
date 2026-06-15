import axios from "axios";

const safeGet = (obj, path, fallback = "") => {
  try {
    return path.split(".").reduce((acc, key) => acc?.[key], obj) ?? fallback;
  } catch {
    return fallback;
  }
};

const normalizeYouTubeItem = (item) => {
  const videoId = safeGet(item, "id.videoId") || safeGet(item, "id");
  if (!videoId) return null;

  return {
    type: "video",
    title: safeGet(item, "snippet.title"),
    description: safeGet(item, "snippet.description") || safeGet(item, "snippet.title"),
    snippet: safeGet(item, "snippet.description") || safeGet(item, "snippet.title"),
    channel: safeGet(item, "snippet.channelTitle"),
    thumbnail:
      safeGet(item, "snippet.thumbnails.medium.url") ||
      safeGet(item, "snippet.thumbnails.default.url"),
    videoId,
    url: `https://www.youtube.com/watch?v=${videoId}`,
    source: "youtube",
    publishedAt: safeGet(item, "snippet.publishedAt"),
    views: 0,
    likes: 0,
  };
};

export const searchYouTube = async (query, options = {}) => {
  const API_KEY = process.env.YOUTUBE_API_KEY;
  const q = query?.trim();
  if (!q) return [];

  const limit = Math.min(25, Number(options?.limit) || 25);

  if (!API_KEY || API_KEY === "undefined" || API_KEY === "") {
    console.warn("[YouTubeService] Missing API key. YouTube API disabled.");
    throw new Error("YouTube API key is missing");
  }

  try {
    // 1. Fetch search results (videos)
    const searchResponse = await axios.get(
      "https://www.googleapis.com/youtube/v3/search",
      {
        timeout: 12000,
        proxy: false,
        params: {
          part: "snippet",
          q,
          maxResults: limit,
          type: "video",
          key: API_KEY,
          safeSearch: "moderate",
        },
      }
    );

    const items = searchResponse?.data?.items || [];
    const normalized = items
      .map(normalizeYouTubeItem)
      .filter(Boolean);

    if (normalized.length === 0) {
      return [];
    }

    // 2. Fetch video details for statistics (views and likes)
    const videoIds = normalized.map(v => v.videoId).join(",");
    try {
      const statsResponse = await axios.get(
        "https://www.googleapis.com/youtube/v3/videos",
        {
          timeout: 6000,
          proxy: false,
          params: {
            part: "statistics",
            id: videoIds,
            key: API_KEY,
          },
        }
      );

      const statsItems = statsResponse?.data?.items || [];
      const statsMap = new Map();
      statsItems.forEach(item => {
        statsMap.set(item.id, {
          views: Number(item?.statistics?.viewCount || 0),
          likes: Number(item?.statistics?.likeCount || 0),
        });
      });

      // Merge stats back to normalized items
      normalized.forEach(video => {
        const stats = statsMap.get(video.videoId);
        if (stats) {
          video.views = stats.views;
          video.likes = stats.likes;
        }
      });
    } catch (statsError) {
      console.error("[YouTubeService] Failed to retrieve statistics for videos:", statsError.message);
      // Continue anyway with default views/likes = 0
    }

    return normalized;

  } catch (error) {
    const status = error?.response?.status;
    const message = error?.response?.data?.error?.message || error?.message;

    console.error("[YouTubeService] API Error:", {
      status,
      message,
    });

    throw new Error(`YouTube API failed: ${message}`);
  }
};