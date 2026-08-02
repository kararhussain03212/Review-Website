import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDatabase() {
  mongoose.set("strictQuery", true);
  await mongoose.connect(env.MONGODB_URI);
  console.log("[db] connected to MongoDB");
  return mongoose.connection;
}

/**
 * Better Auth's mongodbAdapter expects a raw `mongodb` driver Db instance,
 * not a Mongoose connection. Reuse the single Mongoose connection's underlying
 * MongoClient instead of opening a second connection to the same cluster.
 */
export function getRawDb() {
  const client = mongoose.connection.getClient();
  return client.db();
}
