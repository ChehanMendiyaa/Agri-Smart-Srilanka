import "server-only";
import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __agrismartMongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.__agrismartMongooseCache || {
  conn: null,
  promise: null,
};

if (!global.__agrismartMongooseCache) {
  global.__agrismartMongooseCache = cached;
}

/**
 * Connects to MongoDB using MONGODB_URI. Fails fast with a clear error when
 * MONGODB_URI is missing rather than falling back to a silent no-op mode.
 */
export async function connectDB(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not configured. Set a local MongoDB or MongoDB Atlas URI in .env.local."
    );
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 20000,
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
}

export async function disconnectDB(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  cached.conn = null;
  cached.promise = null;
}
