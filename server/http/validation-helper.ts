import "server-only";
import { validationError } from "./api-error";
import type { FieldError, Parsed, ParsedValues } from "./types";

export const ok = <T>(value: T): Parsed<T> => ({ ok: true, value });
export const fail = (message: string): Parsed<never> => ({ ok: false, message });

export function collectFields<T extends Record<string, Parsed<unknown>>>(
  fields: T,
): ParsedValues<T> {
  const errors: FieldError[] = [];
  const values: Record<string, unknown> = {};
  for (const [field, parsed] of Object.entries(fields)) {
    if (parsed.ok) values[field] = parsed.value;
    else errors.push({ field, message: parsed.message });
  }
  if (errors.length) throw validationError(errors);
  return values as ParsedValues<T>;
}

export function parseText(raw: unknown): Parsed<string> {
  if (typeof raw !== "string" || raw.trim() === "") return fail("is required");
  return ok(raw.trim());
}

export function parseEmail(raw: unknown): Parsed<string> {
  const text = parseText(raw);
  if (!text.ok) return text;
  const email = text.value.toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? ok(email) : fail("must be a valid email address");
}

export function parseAirportCode(raw: unknown): Parsed<string> {
  const text = parseText(raw);
  if (!text.ok) return text;
  const code = text.value.toUpperCase();
  return /^[A-Z]{3}$/.test(code) ? ok(code) : fail("must be a 3-letter IATA airport code");
}

export function parsePositiveNumber(raw: unknown): Parsed<number> {
  const value = toNumber(raw);
  if (value === undefined) return fail("must be a number");
  return value > 0 ? ok(value) : fail("must be greater than 0");
}

export function parsePositiveInteger(raw: unknown): Parsed<number> {
  const number = parsePositiveNumber(raw);
  if (!number.ok) return number;
  return Number.isInteger(number.value) ? number : fail("must be a whole number");
}

function toNumber(raw: unknown): number | undefined {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : undefined;
  if (typeof raw !== "string" || raw.trim() === "") return undefined;
  const value = Number(raw.trim());
  return Number.isFinite(value) ? value : undefined;
}
