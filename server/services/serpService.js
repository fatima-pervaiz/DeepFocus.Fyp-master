import axios from "axios";

const clean = (v) => (v === undefined || v === null ? "" : String(v));

export const hasGoogleCse = () => {
  const apiKey = process.env.GOOGLE_CSE_API_KEY;
  const cx = process.env.GOOGLE_CSE_CX;
  return !!apiKey && apiKey !== "undefined" && !!cx && cx !== "undefined";
};

export const searchGoogle = async (query, num = 10, start = 1) => {
  const q = clean(query).trim();
  if (!q) return [];

  const API_KEY = process.env.GOOGLE_CSE_API_KEY;
  const CX = process.env.GOOGLE_CSE_CX;

  if (!hasGoogleCse()) {
    console.warn("[serpService] Missing GOOGLE_CSE_API_KEY or GOOGLE_CSE_CX");
    return [];
  }

  try {
    const res = await axios.get("https://www.googleapis.com/customsearch/v1", {
      timeout: 12000,
      proxy: false,
      params: {
        key: API_KEY,
        cx: CX,
        q,
        start: Math.max(1, start),
        num: Math.min(Math.max(1, num), 10),
        safe: "active",
      },
    });

    return Array.isArray(res?.data?.items) ? res.data.items : [];
  } catch (err) {
    console.error("[serpService] API Error:", {
      message: err?.response?.data?.error?.message || err?.message,
      status: err?.response?.status,
    });
    return [];
  }
};
