import "server-only";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import path from "node:path";
import { getDb } from "./client";

export function runMigrations() {
  migrate(getDb(), {
    migrationsFolder: path.join(process.cwd(), "server", "db", "migrations"),
  });
}
