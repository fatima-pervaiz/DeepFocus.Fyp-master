import mongoose from "mongoose";

const SearchMetaSchema = new mongoose.Schema(
  {
    query: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    sourceType: {
      type: String,
      required: true,
      enum: ["youtube", "articles", "courses"],
    },
    lastFetchedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

SearchMetaSchema.index({ query: 1, sourceType: 1 }, { unique: true });

const SearchMeta = mongoose.model("SearchMeta", SearchMetaSchema);
export default SearchMeta;
