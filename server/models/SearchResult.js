import mongoose from "mongoose";

const SearchResultSchema = new mongoose.Schema(
  {
    query: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    type: {
      type: String,
      required: true,
      enum: ["video", "article", "course"],
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    snippet: {
      type: String,
      trim: true,
      default: "",
    },
    source: {
      type: String,
      trim: true,
      default: "",
    },
    // Video-specific fields
    channel: {
      type: String,
      trim: true,
      default: "",
    },
    thumbnail: {
      type: String,
      trim: true,
      default: "",
    },
    videoId: {
      type: String,
      trim: true,
      default: "",
    },
    // Course-specific fields
    platform: {
      type: String,
      trim: true,
      default: "",
    },
    isFree: {
      type: Boolean,
      default: null,
    },
    // Scored fields
    score: {
      type: Number,
      default: 0,
    },
    views: {
      type: Number,
      default: 0,
    },
    likeRatio: {
      type: Number,
      default: 0,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    fetchedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes required by Phase 1
SearchResultSchema.index({ query: 1 });
SearchResultSchema.index({ type: 1 });
SearchResultSchema.index({ title: 1 });
// Compound text index for text searching across title and snippet
SearchResultSchema.index({ title: "text", snippet: "text" });

const SearchResult = mongoose.model("SearchResult", SearchResultSchema);
export default SearchResult;
