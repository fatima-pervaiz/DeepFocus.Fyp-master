import mongoose from "mongoose";

export let isDbConnected = false;

// Disable Mongoose command buffering so it doesn't hang when DB is not running
mongoose.set("bufferCommands", false);

// Dynamically handle connection state changes using Mongoose connection events
mongoose.connection.on("connected", () => {
  isDbConnected = true;
  console.log("📡 MongoDB Connected Successfully");
});

mongoose.connection.on("disconnected", () => {
  isDbConnected = false;
  console.warn("⚠️ MongoDB Disconnected. Operating in mock/fallback mode.");
});

mongoose.connection.on("error", (err) => {
  isDbConnected = false;
  console.error(`❌ MongoDB Connection Error: ${err.message}`);
});

const connectDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/deepfocus";
    
    // Attempt asynchronous connection with a short timeout to prevent blocking startup
    await mongoose.connect(connStr, {
      serverSelectionTimeoutMS: 3000, // 3 seconds timeout
      connectTimeoutMS: 3000,
    });
  } catch (error) {
    isDbConnected = false;
    console.error(`❌ MongoDB Initial Connection Failed: ${error.message}`);
    console.warn("⚠️ Continuing application execution without active DB connection. Caching and authentication services will operate in mock/fallback mode.");
  }
};

export default connectDB;
