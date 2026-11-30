import "server-only";
import type { Parsed } from "../http/types";
import { collectFields, fail, ok, parseEmail, parseText } from "../http/validation-helper";
import type { Credentials, NewAdmin, Registration } from "./types";

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

export function parseCredentials(body: Record<string, unknown>): Credentials {
  return collectFields({
    email: parseEmail(body.email),
    password: typeof body.password === "string" && body.password ? ok(body.password) : fail("is required"),
  });
}

export function parseNewAdmin(body: Record<string, unknown>): NewAdmin {
  return collectFields({
    name: parseText(body.name),
    email: parseEmail(body.email),
    password: parseNewPassword(body.password),
  });
}

export function parseRegistration(body: Record<string, unknown>): Registration {
  return collectFields({
    name: parseText(body.name),
    company: parseText(body.company),
    email: parseEmail(body.email),
    password: parseNewPassword(body.password),
  });
}

function parseNewPassword(raw: unknown): Parsed<string> {
  if (typeof raw !== "string" || raw === "") return fail("is required");
  if (raw.length < MIN_PASSWORD_LENGTH) return fail(`must be at least ${MIN_PASSWORD_LENGTH} characters`);
  if (raw.length > MAX_PASSWORD_LENGTH) return fail(`must be at most ${MAX_PASSWORD_LENGTH} characters`);
  return ok(raw);
}
