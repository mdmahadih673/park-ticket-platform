import { MongoClient } from "mongodb";
import { getBackendEnv } from "./env.js";

const env = getBackendEnv();
export const mongoClient = new MongoClient(env.MONGODB_URI);
let connectionPromise: Promise<MongoClient> | null = null;

export function connectToMongoDB(): Promise<MongoClient> {
  if (!connectionPromise) {
    connectionPromise = mongoClient.connect().catch(() => {
      connectionPromise = null;
      throw new Error("MongoDB connection is unavailable.");
    });
  }

  return connectionPromise;
}

export const db = mongoClient.db(env.MONGODB_DB_NAME);

export async function disconnectFromMongoDB() {
  const activeConnection = connectionPromise;
  if (!activeConnection) {
    return;
  }

  try {
    await activeConnection;
  } finally {
    await mongoClient.close();
    connectionPromise = null;
  }
}
