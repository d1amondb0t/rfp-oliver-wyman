"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { postForm } from "@/app/components/api-client-helper";
import { FormError, FormField, SubmitButton, inputClasses } from "@/app/components/form-field";
import type { FieldErrors } from "@/app/components/types";
import type { Airport } from "@/server/airports/types";
import { MAX_EMAIL_LENGTH, toFormData, validateNewRfp } from "./new-rfp-validation-helper";
import type { NewRfpInput, RfpCreated } from "./types";

const emptyInput: NewRfpInput = { origin: "", destination: "", tons: "", maxTransitDays: "", shipperEmail: "" };

export function NewRfpForm({ airports }: { airports: Airport[] }) {
  const router = useRouter();
  const [input, setInput] = useState(emptyInput);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const update = (field: keyof NewRfpInput) => (value: string) => {
    const next = { ...input, [field]: value };
    setInput(next);
    if (fieldErrors[field] || (field === "origin" && fieldErrors.destination)) {
      setFieldErrors(validateNewRfp(next));
    }
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = validateNewRfp(input);
    setFieldErrors(errors);
    setError(null);
    if (Object.keys(errors).length > 0) return;

    setBusy(true);
    const result = await postForm<RfpCreated>("/api/rfps", toFormData(input));
    if (!result.ok) {
      setBusy(false);
      setFieldErrors(result.fieldErrors);
      setError(result.error);
      return;
    }
    router.push(`/portal/rfps/${result.data.rfpId}`);
  }

  const errorProps = (field: keyof NewRfpInput) => ({
    "aria-invalid": fieldErrors[field] ? true : undefined,
    "aria-describedby": fieldErrors[field] ? `${field}-error` : undefined,
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-5 rounded-lg border border-zinc-200 bg-white px-5 py-6">
      <FormError message={error} />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="origin" label="Origin" error={fieldErrors.origin}>
          <AirportSelect id="origin" value={input.origin} airports={airports} onChange={update("origin")} {...errorProps("origin")} />
        </FormField>
        <FormField id="destination" label="Destination" error={fieldErrors.destination}>
          <AirportSelect
            id="destination"
            value={input.destination}
            airports={airports}
            excluded={input.origin}
            onChange={update("destination")}
            {...errorProps("destination")}
          />
        </FormField>
        <FormField id="tons" label="Tons" error={fieldErrors.tons} hint="Total weight for this lane">
          <input
            id="tons"
            type="number"
            inputMode="decimal"
            min="0.1"
            step="0.1"
            value={input.tons}
            onChange={(event) => update("tons")(event.target.value)}
            className={inputClasses}
            {...errorProps("tons")}
          />
        </FormField>
        <FormField
          id="maxTransitDays"
          label="Max transit days"
          error={fieldErrors.maxTransitDays}
          hint="Latest acceptable door-to-door time"
        >
          <input
            id="maxTransitDays"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            value={input.maxTransitDays}
            onChange={(event) => update("maxTransitDays")(event.target.value)}
            className={inputClasses}
            {...errorProps("maxTransitDays")}
          />
        </FormField>
      </div>
      <FormField
        id="shipperEmail"
        label="Your email and requirements"
        error={fieldErrors.shipperEmail}
        hint={`${input.shipperEmail.trim().length.toLocaleString("en-GB")} / ${MAX_EMAIL_LENGTH.toLocaleString("en-GB")} characters. Mention special handling such as dangerous goods, temperature control, fragile, high-value or oversized cargo.`}
      >
        <textarea
          id="shipperEmail"
          rows={8}
          value={input.shipperEmail}
          onChange={(event) => update("shipperEmail")(event.target.value)}
          placeholder="Hi team, we need to move 12 t of pharmaceuticals from FRA to JFK, kept at 2-8 C on every leg…"
          className={inputClasses}
          {...errorProps("shipperEmail")}
        />
      </FormField>
      <div className="sm:w-64">
        <SubmitButton busy={busy} busyLabel="Submitting and routing…">
          Submit RFP
        </SubmitButton>
      </div>
    </form>
  );
}

function AirportSelect({
  id,
  value,
  airports,
  excluded,
  onChange,
  ...aria
}: {
  id: string;
  value: string;
  airports: Airport[];
  excluded?: string;
  onChange: (value: string) => void;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  return (
    <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className={inputClasses} {...aria}>
      <option value="">Select an airport</option>
      {airports.map((airport) => (
        <option key={airport.code} value={airport.code} disabled={airport.code === excluded}>
          {airport.name ? `${airport.code} – ${airport.name}` : airport.code}
        </option>
      ))}
    </select>
  );
}
