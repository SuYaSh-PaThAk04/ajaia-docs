import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import mongoose from "mongoose";
import { seedUsers } from "@/lib/seed";

type MongoCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  memoryUri: string | null;
};

const globalForMongo = globalThis as typeof globalThis & { __ajaiaMongo?: MongoCache };

const cache: MongoCache = globalForMongo.__ajaiaMongo ?? {
  conn: null,
  promise: null,
  memoryUri: null,
};

globalForMongo.__ajaiaMongo = cache;

async function resolveMongoUri(): Promise<string> {
  if (process.env.MONGODB_URI) {
    return process.env.MONGODB_URI;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("MONGODB_URI is required in production.");
  }

  if (cache.memoryUri) {
    return cache.memoryUri;
  }

  const { MongoMemoryServer } = await import("mongodb-memory-server");
  const dbPath = path.join(os.tmpdir(), "ajaia-docs-mongo");
  fs.mkdirSync(dbPath, { recursive: true });

  const memory = await MongoMemoryServer.create({
    instance: {
      dbName: "ajaia-docs",
      dbPath,
      storageEngine: "wiredTiger",
    },
  });

  cache.memoryUri = memory.getUri();
  return cache.memoryUri;
}

export async function connectDb() {
  if (cache.conn) {
    return cache.conn;
  }

  if (!cache.promise) {
    cache.promise = (async () => {
      const uri = await resolveMongoUri();
      const conn = await mongoose.connect(uri, { dbName: "ajaia-docs" });
      await seedUsers();
      return conn;
    })();
  }

  cache.conn = await cache.promise;
  return cache.conn;
}
