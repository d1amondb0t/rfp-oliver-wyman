import "server-only";
import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { mkdirSync } from "node:fs";
import path from "node:path";
import * as schema from "./schema";

export type Db = BetterSQLite3Database<typeof schema>;

export type DbWriter = Pick<Db, "insert" | "update">;

export type DbReader = Pick<Db, "select">;

const globalForDb = globalThis as unknown as { db?: Db };

export function databasePath() {
  return process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "rfp.db");
}

function openDatabase(): Db {
  const file = databasePath();
  mkdirSync(path.dirname(file), { recursive: true });
  const sqlite = new Database(file);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  return drizzle(sqlite, { schema });
}

export function getDb(): Db {
  globalForDb.db ??= openDatabase();
  return globalForDb.db;
}
