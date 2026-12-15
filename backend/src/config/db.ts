import { MongoClient, type Db } from "mongodb";
import { getBackendEnv } from "./env.js";

let client: MongoClient | null = null;
let database: Db | null = null;

/**
 * Connects to MongoDB Atlas using MongoDB Node.js Driver 7 and caches the client.
 */
export async function connectToDatabase() {
  if (database && client) {
    return { client, db: database };
  }

  const { MONGODB_URI, MONGODB_DB_NAME } = getBackendEnv();
  client = new MongoClient(MONGODB_URI);
  await client.connect();
  database = client.db(MONGODB_DB_NAME);

  return { client, db: database };
}

/**
 * Returns the active MongoDB database instance.
 */
export function getDb() {
  if (!database) {
    throw new Error("Database not initialized. Call connectToDatabase() first.");
  }
  return database;
}

/**
 * Returns the active MongoDB client instance (for multi-document transactions).
 */
export function getMongoClient() {
  if (!client) {
    throw new Error("MongoClient not initialized. Call connectToDatabase() first.");
  }
  return client;
}

/**
 * Closes the MongoDB client connection cleanly on shutdown.
 */
export async function closeDatabase() {
  if (client) {
    await client.close();
    client = null;
    database = null;
  }
}
