import mongoose from "mongoose";

type CachedConnection = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalWithMongoose = global as typeof globalThis & {
  mongooseCache?: CachedConnection;
};

const cached: CachedConnection =
  globalWithMongoose.mongooseCache ?? { conn: null, promise: null };

globalWithMongoose.mongooseCache = cached;

export async function connectToDatabase() {
  if (cached.conn) {
    return cached.conn;
  }

  const mongodbUri = process.env.MONGODB_URI;

  if (!mongodbUri) {
    throw new Error("MONGODB_URI is required. Copy .env.example to .env.local.");
  }

  cached.promise ??= mongoose.connect(mongodbUri, {
    bufferCommands: false
  });

  cached.conn = await cached.promise;
  return cached.conn;
}
