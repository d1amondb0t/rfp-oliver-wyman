import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

export const AUTH_COOKIE = "rfp_auth";

export const AUTH_COOKIE_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export function signedUserCookie(userId: number) {
  const expiresAt = Math.floor(Date.now() / 1000) + AUTH_COOKIE_MAX_AGE_SECONDS;
  const payload = `${userId}.${expiresAt}`;
  return `${payload}.${sign(payload)}`;
}

export function userIdFromCookie(value: string): number | null {
  const [userId, expiresAt, signature] = value.split(".");
  if (!userId || !expiresAt || !signature) return null;
  if (!signatureMatches(`${userId}.${expiresAt}`, signature)) return null;
  if (Number(expiresAt) * 1000 < Date.now()) return null;
  return Number(userId);
}

export function authCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: AUTH_COOKIE_MAX_AGE_SECONDS,
  };
}

function signatureMatches(payload: string, signature: string) {
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function sign(payload: string) {
  return createHmac("sha256", authSecret()).update(payload).digest("base64url");
}

function authSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set; add it to .env to enable login");
  return secret;
}
