import mongoose from 'mongoose';

/**
 * MongoDB connection with serverless-friendly caching.
 * 
 * In serverless environments (Vercel), each invocation may cold-start a new
 * process. We cache the connection promise on `global` so that warm invocations
 * reuse the existing connection instead of opening a new one every time.
 */

/** @type {{ conn: mongoose.Connection | null, promise: Promise<mongoose.Mongoose> | null }} */
let cached = global.__mongooseCache;

if (!cached) {
  cached = global.__mongooseCache = { conn: null, promise: null };
}

async function connectDB() {
  // Return cached connection if it's already established
  if (cached.conn) {
    return cached.conn;
  }

  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is not defined. Check your .env file.');
  }

  // If there's no pending connection promise, create one
  if (!cached.promise) {
    const opts = {
      maxPoolSize: 10,
      bufferCommands: false, // Fail fast instead of buffering when disconnected
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongooseInstance) => {
      console.log('✅ MongoDB connected successfully');
      return mongooseInstance;
    });
  }

  try {
    const mongooseInstance = await cached.promise;
    cached.conn = mongooseInstance.connection;
    return cached.conn;
  } catch (err) {
    // Reset promise so next call retries the connection
    cached.promise = null;
    throw err;
  }
}

export default connectDB;
