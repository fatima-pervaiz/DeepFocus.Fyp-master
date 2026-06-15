import mongoose from "mongoose";

const FocusSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    duration: {
      type: Number,
      required: [true, "Focus session duration is required"],
      min: [1, "Session duration must be at least 1 minute"],
    },
    subject: {
      type: String,
      trim: true,
      default: "General Learning",
    },
  },
  {
    timestamps: true,
  }
);

const FocusSession = mongoose.model("FocusSession", FocusSessionSchema);
export default FocusSession;
