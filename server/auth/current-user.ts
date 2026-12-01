import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "../db/client";
import { ApiError } from "../http/api-error";
import { findUserById } from "./account-queries";
import { homePathFor } from "./accounts";
import { AUTH_COOKIE, userIdFromCookie } from "./cookie-helper";
import type { AuthUser, CustomerUser } from "./types";

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookie = (await cookies()).get(AUTH_COOKIE)?.value;
  const userId = cookie ? userIdFromCookie(cookie) : null;
  return userId === null ? null : (findUserById(getDb(), userId) ?? null);
}

export async function requireApiUser(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "Log in to continue");
  return user;
}

export async function requireApiAdmin(): Promise<AuthUser> {
  const user = await requireApiUser();
  if (user.role !== "admin") throw new ApiError(403, "Only the RFP Response Team can do this");
  return user;
}

export async function requireApiCustomer(): Promise<CustomerUser> {
  const user = await requireApiUser();
  if (user.role !== "customer" || user.customerId === null) {
    throw new ApiError(403, "Only the customer who sent the RFP can do this");
  }
  return user as CustomerUser;
}

export async function requireAdminPage(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect(homePathFor(user.role));
  return user;
}

export async function requireCustomerPage(): Promise<CustomerUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "customer" || user.customerId === null) redirect(homePathFor(user.role));
  return user as CustomerUser;
}
