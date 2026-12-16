import { MongoClient } from 'mongodb';
import 'dotenv/config'

const mongoUri = process.env.MONGODB_URI as string;
const client = new MongoClient(mongoUri);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}
 
export const db = client.db(process.env.MONGODB_DB_NAME);

// Call this only when your application terminates
export async function disconnectFromMongoDB() {
  await client.close();
}