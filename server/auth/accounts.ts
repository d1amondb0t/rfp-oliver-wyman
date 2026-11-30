import "server-only";
import { cookies } from "next/headers";
import { getDb } from "../db/client";
import { customers, users } from "../db/schema";
import type { UserRole } from "../db/types";
import { ApiError } from "../http/api-error";
import { emailTaken, findCustomerIdByEmail, findUserWithPassword } from "./account-queries";
import { AUTH_COOKIE, authCookieOptions, signedUserCookie } from "./cookie-helper";
import { hashPassword, verifyPassword } from "./password-helper";
import type { Credentials, LoginResult, NewAdmin, Registration } from "./types";

const homeByRole: Record<UserRole, string> = {
  admin: "/admin",
  customer: "/portal",
};

export function homePathFor(role: UserRole) {
  return homeByRole[role];
}

export async function registerCustomer(input: Registration): Promise<LoginResult> {
  const passwordHash = await hashPassword(input.password);
  const db = getDb();
  const userId = db.transaction((tx) => {
    if (emailTaken(tx, input.email)) throw new ApiError(409, `An account with email ${input.email} already exists`);
    const customerId =
      findCustomerIdByEmail(tx, input.email) ??
      tx.insert(customers).values({ name: input.company, email: input.email }).returning({ id: customers.id }).get().id;
    return tx
      .insert(users)
      .values({ email: input.email, name: input.name, passwordHash, role: "customer", customerId })
      .returning({ id: users.id })
      .get().id;
  });
  await setAuthCookie(userId);
  return { role: "customer", redirectTo: homePathFor("customer") };
}

export async function createAdmin(input: NewAdmin) {
  const passwordHash = await hashPassword(input.password);
  const db = getDb();
  if (emailTaken(db, input.email)) throw new ApiError(409, `An account with email ${input.email} already exists`);
  return db
    .insert(users)
    .values({ email: input.email, name: input.name, passwordHash, role: "admin" })
    .returning({ id: users.id, email: users.email, name: users.name, role: users.role })
    .get();
}

export async function logIn(credentials: Credentials): Promise<LoginResult> {
  const user = findUserWithPassword(getDb(), credentials.email);
  if (!user || !(await verifyPassword(credentials.password, user.passwordHash))) {
    throw new ApiError(401, "Email or password is incorrect");
  }
  await setAuthCookie(user.id);
  return { role: user.role, redirectTo: homePathFor(user.role) };
}

export async function logOut() {
  (await cookies()).delete(AUTH_COOKIE);
}

async function setAuthCookie(userId: number) {
  (await cookies()).set(AUTH_COOKIE, signedUserCookie(userId), authCookieOptions());
}
