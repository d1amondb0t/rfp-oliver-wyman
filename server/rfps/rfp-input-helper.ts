import "server-only";
import type { AuthUser } from "../auth/types";
import { validationError } from "../http/api-error";
import type { Parsed } from "../http/types";
import {
  collectFields,
  parseAirportCode,
  parsePositiveInteger,
  parsePositiveNumber,
  parseText,
} from "../http/validation-helper";
import type { NewRfp, ShipperEmail } from "./types";

const MAX_EMAIL_FILE_BYTES = 1024 * 1024;

export async function parseNewRfp(form: FormData, user: AuthUser): Promise<NewRfp> {
  const input = collectFields({
    customerId: customerIdFor(user, form),
    origin: parseAirportCode(form.get("origin")),
    destination: parseAirportCode(form.get("destination")),
    tons: parsePositiveNumber(form.get("tons")),
    maxTransitDays: parsePositiveInteger(form.get("maxTransitDays")),
    shipperEmail: await parseShipperEmail(form.get("shipperEmail")),
  });
  if (input.origin === input.destination) {
    throw validationError([{ field: "destination", message: "must differ from origin" }]);
  }
  return input;
}

function customerIdFor(user: AuthUser, form: FormData): Parsed<number> {
  if (user.customerId !== null) return { ok: true, value: user.customerId };
  return parsePositiveInteger(form.get("customerId"));
}

async function parseShipperEmail(raw: FormDataEntryValue | null): Promise<Parsed<ShipperEmail>> {
  if (!(raw instanceof File)) return withFileName(parseText(raw), null);
  if (!raw.name.toLowerCase().endsWith(".txt")) return { ok: false, message: "must be a .txt file" };
  if (raw.size > MAX_EMAIL_FILE_BYTES) return { ok: false, message: "must be 1 MB or smaller" };
  return withFileName(parseText(await raw.text()), raw.name);
}

function withFileName(text: Parsed<string>, fileName: string | null): Parsed<ShipperEmail> {
  return text.ok ? { ok: true, value: { text: text.value, fileName } } : text;
}
