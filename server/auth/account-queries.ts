import "server-only";
import { eq } from "drizzle-orm";
import type { DbReader } from "../db/client";
import { customers, users } from "../db/schema";
import type { AuthUser } from "./types";

const authUserColumns = {
  id: users.id,
  email: users.email,
  name: users.name,
  role: users.role,
  customerId: users.customerId,
};

export function findUserById(db: DbReader, id: number): AuthUser | undefined {
  return db.select(authUserColumns).from(users).where(eq(users.id, id)).get();
}

export function findUserWithPassword(db: DbReader, email: string) {
  return db
    .select({ ...authUserColumns, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.email, email))
    .get();
}

export function emailTaken(db: DbReader, email: string) {
  return db.select({ id: users.id }).from(users).where(eq(users.email, email)).get() !== undefined;
}

export function findCustomerIdByEmail(db: DbReader, email: string) {
  return db.select({ id: customers.id }).from(customers).where(eq(customers.email, email)).get()?.id;
}
