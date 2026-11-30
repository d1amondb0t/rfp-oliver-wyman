import "server-only";
import { eq, inArray } from "drizzle-orm";
import type { Db } from "../db/client";
import { airports, customers } from "../db/schema";
import { validationError } from "../http/api-error";
import type { FieldError } from "../http/types";
import type { NewRfp } from "./types";

export function assertReferencesExist(db: Db, input: NewRfp) {
  const errors = [...missingCustomer(db, input.customerId), ...missingAirports(db, input)];
  if (errors.length) throw validationError(errors);
}

function missingCustomer(db: Db, customerId: number): FieldError[] {
  const customer = db.select({ id: customers.id }).from(customers).where(eq(customers.id, customerId)).get();
  return customer ? [] : [{ field: "customerId", message: `customer ${customerId} does not exist` }];
}

function missingAirports(db: Db, input: NewRfp): FieldError[] {
  const known = new Set(
    db
      .select({ code: airports.code })
      .from(airports)
      .where(inArray(airports.code, [input.origin, input.destination]))
      .all()
      .map((row) => row.code),
  );
  return (["origin", "destination"] as const)
    .filter((field) => !known.has(input[field]))
    .map((field) => ({ field, message: `airport ${input[field]} is not in the flight network` }));
}
