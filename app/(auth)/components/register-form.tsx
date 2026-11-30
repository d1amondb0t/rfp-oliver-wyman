"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type InputHTMLAttributes } from "react";
import { postJson } from "@/app/components/api-client-helper";
import { FormError, FormField, SubmitButton, inputClasses } from "@/app/components/form-field";
import type { FieldErrors } from "@/app/components/types";
import { readRegisterInput, validateRegisterInput } from "./register-validation-helper";
import type { LoginResponse } from "./types";

export function RegisterForm() {
  const router = useRouter();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = readRegisterInput(new FormData(event.currentTarget));
    const errors = validateRegisterInput(input);
    setFieldErrors(errors);
    setError(null);
    if (Object.keys(errors).length > 0) return;

    setBusy(true);
    const { name, company, email, password } = input;
    const result = await postJson<LoginResponse>("/api/auth/register", { name, company, email, password });
    if (!result.ok) {
      setBusy(false);
      setFieldErrors(result.fieldErrors);
      setError(result.error);
      return;
    }
    router.replace(result.data.redirectTo);
    router.refresh();
  }

  const field = (id: keyof typeof labels, props: InputHTMLAttributes<HTMLInputElement>) => (
    <FormField id={id} label={labels[id]} error={fieldErrors[id]}>
      <input
        id={id}
        name={id}
        required
        aria-invalid={fieldErrors[id] ? true : undefined}
        aria-describedby={fieldErrors[id] ? `${id}-error` : undefined}
        className={inputClasses}
        {...props}
      />
    </FormField>
  );

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <FormError message={error} />
      {field("name", { autoComplete: "name" })}
      {field("company", { autoComplete: "organization" })}
      {field("email", { type: "email", autoComplete: "email" })}
      {field("password", { type: "password", autoComplete: "new-password", minLength: 8, maxLength: 128 })}
      {field("confirmPassword", { type: "password", autoComplete: "new-password" })}
      <SubmitButton busy={busy} busyLabel="Creating account…">
        Create account
      </SubmitButton>
    </form>
  );
}

const labels = {
  name: "Your name",
  company: "Company",
  email: "Work email",
  password: "Password",
  confirmPassword: "Confirm password",
};
