import mongoose from "mongoose";
import { env } from "./env.js";

let isMongoConnected = false;

export async function connectDatabase(): Promise<boolean> {
  try {
    mongoose.set("strictQuery", true);
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 8000,
    });
    isMongoConnected = true;
    console.log(`[DB] Connected to MongoDB at ${env.mongodbUri}`);
    return true;
  } catch (error) {
    isMongoConnected = false;
    console.warn(
      `[DB] MongoDB not reachable at ${env.mongodbUri}. Falling back to local runtime persistence until MongoDB is started.`
    );
    if (error instanceof Error) {
      console.warn(`[DB] Reason: ${error.message}`);
    }
    return false;
  }
}

export function getDatabaseStatus(): {
  connected: boolean;
  engine: "mongodb" | "runtime-fallback";
  uri: string;
} {
  const ready = isMongoConnected && mongoose.connection.readyState === 1;
  return {
    connected: ready,
    engine: ready ? "mongodb" : "runtime-fallback",
    uri: env.mongodbUri.replace(/\/\/([^:]+):([^@]+)@/, "//***:***@"),
  };
}
