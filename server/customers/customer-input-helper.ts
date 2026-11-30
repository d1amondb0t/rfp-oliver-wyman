import "server-only";
import { collectFields, parseEmail, parseText } from "../http/validation-helper";
import type { NewCustomer } from "./types";

export function parseNewCustomer(body: Record<string, unknown>): NewCustomer {
  return collectFields({
    name: parseText(body.name),
    email: parseEmail(body.email),
  });
}
