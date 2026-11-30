import "server-only";
import { asc } from "drizzle-orm";
import { getDb } from "../db/client";
import { customers } from "../db/schema";
import { listRfpSummaries } from "../rfps/rfp-queries";
import { groupBy } from "../shared/collection-helper";
import type { CustomerWithRfps } from "./types";

export function listCustomersWithRfps(): CustomerWithRfps[] {
  const rows = getDb()
    .select({ id: customers.id, name: customers.name, email: customers.email })
    .from(customers)
    .orderBy(asc(customers.name))
    .all();
  const rfpsByCustomer = groupBy(listRfpSummaries(), (rfp) => rfp.customerId);
  return rows.map((customer) => ({ ...customer, rfps: rfpsByCustomer.get(customer.id) ?? [] }));
}
