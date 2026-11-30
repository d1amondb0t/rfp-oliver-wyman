import "server-only";
import { asc } from "drizzle-orm";
import { getDb } from "../db/client";
import { airports } from "../db/schema";
import type { Airport } from "./types";

export function listAirports(): Airport[] {
  return getDb().select({ code: airports.code, name: airports.name }).from(airports).orderBy(asc(airports.code)).all();
}
