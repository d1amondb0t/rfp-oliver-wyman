import type { FieldErrors } from "@/app/components/types";
import type { RegisterInput } from "./types";

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function readRegisterInput(form: FormData): RegisterInput {
  const text = (name: string) => String(form.get(name) ?? "");
  return {
    name: text("name").trim(),
    company: text("company").trim(),
    email: text("email").trim(),
    password: text("password"),
    confirmPassword: text("confirmPassword"),
  };
}

export function validateRegisterInput(input: RegisterInput): FieldErrors {
  const errors: FieldErrors = {};
  if (!input.name) errors.name = "Enter your name";
  if (!input.company) errors.company = "Enter your company name";
  if (!EMAIL_PATTERN.test(input.email)) errors.email = "Enter a valid email address";
  if (input.password.length < MIN_PASSWORD_LENGTH) errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters`;
  else if (input.password.length > MAX_PASSWORD_LENGTH) errors.password = `Use at most ${MAX_PASSWORD_LENGTH} characters`;
  if (input.confirmPassword !== input.password) errors.confirmPassword = "Passwords do not match";
  return errors;
}
