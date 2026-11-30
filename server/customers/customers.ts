import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "../db/client";
import { customers } from "../db/schema";
import { ApiError } from "../http/api-error";
import type { NewCustomer } from "./types";

export function createCustomer(input: NewCustomer) {
  const db = getDb();
  const existing = db.select().from(customers).where(eq(customers.email, input.email)).get();
  if (existing) {
    throw new ApiError(409, `A customer with email ${input.email} already exists`);
  }
  return db.insert(customers).values(input).returning().get();
}
