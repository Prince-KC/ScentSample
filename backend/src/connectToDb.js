import mongoose from "mongoose";

// Cache the connection across serverless invocations (Vercel reuses warm instances)
let cached = globalThis.__mongoose;
if (!cached) cached = globalThis.__mongoose = { conn: null, promise: null };

const connectToDb = async () => {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/scentSampleNepal";
    cached.promise = mongoose
      .connect(mongoUri, { serverSelectionTimeoutMS: 10000 })
      .then((m) => {
        console.log("Connected successfully to MongoDB database: scentSampleNepal");
        return m;
      })
      .catch((error) => {
        cached.promise = null; // allow retry on next request
        console.error("MongoDB connection error:", error.message);
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};

export default connectToDb;
