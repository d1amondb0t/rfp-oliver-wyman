import type { FieldErrors } from "@/app/components/types";
import type { NewRfpInput } from "./types";

export const MIN_EMAIL_LENGTH = 20;
export const MAX_EMAIL_LENGTH = 10_000;

export function validateNewRfp(input: NewRfpInput): FieldErrors {
  const errors: FieldErrors = {};
  if (!input.origin) errors.origin = "Choose an origin airport";
  if (!input.destination) errors.destination = "Choose a destination airport";
  else if (input.destination === input.origin) errors.destination = "Destination must differ from origin";
  const tonsError = tonsProblem(input.tons);
  if (tonsError) errors.tons = tonsError;
  const daysError = transitDaysProblem(input.maxTransitDays);
  if (daysError) errors.maxTransitDays = daysError;
  const emailError = shipperEmailProblem(input.shipperEmail);
  if (emailError) errors.shipperEmail = emailError;
  return errors;
}

export function toFormData(input: NewRfpInput) {
  const form = new FormData();
  for (const [key, value] of Object.entries(input)) form.set(key, value.trim());
  return form;
}

function tonsProblem(raw: string) {
  const tons = Number(raw);
  if (raw.trim() === "" || !Number.isFinite(tons)) return "Enter the weight in tons";
  if (tons <= 0) return "Tons must be greater than 0";
  return null;
}

function transitDaysProblem(raw: string) {
  const days = Number(raw);
  if (raw.trim() === "" || !Number.isFinite(days)) return "Enter the maximum transit days";
  if (!Number.isInteger(days) || days < 1) return "Use a whole number of days, 1 or more";
  return null;
}

function shipperEmailProblem(raw: string) {
  const length = raw.trim().length;
  if (length === 0) return "Paste your email or describe your requirements";
  if (length < MIN_EMAIL_LENGTH) return `Write at least ${MIN_EMAIL_LENGTH} characters so we can read your requirements`;
  if (length > MAX_EMAIL_LENGTH) return `Keep it under ${MAX_EMAIL_LENGTH.toLocaleString("en-GB")} characters`;
  return null;
}
