import { MongoClient } from "mongodb";
import { getBackendEnv } from "./env.js";

const env = getBackendEnv();
const client = new MongoClient(env.MONGODB_URI);
let connectionPromise: Promise<MongoClient> | null = null;

export function connectToMongoDB(): Promise<MongoClient> {
  if (!connectionPromise) {
    connectionPromise = client.connect().catch(() => {
      connectionPromise = null;
      throw new Error("MongoDB connection is unavailable.");
    });
  }

  return connectionPromise;
}

export const db = client.db(env.MONGODB_DB_NAME);

export async function disconnectFromMongoDB() {
  const activeConnection = connectionPromise;
  if (!activeConnection) {
    return;
  }

  try {
    await activeConnection;
  } finally {
    await client.close();
    connectionPromise = null;
  }
}
