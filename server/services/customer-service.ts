import "server-only";
import { requireApiAdmin } from "../auth/current-user";
import { parseNewCustomer } from "../customers/customer-input-helper";
import * as customers from "../customers/customers";
import { readJson } from "../http/request-helper";

export async function createCustomer(request: Request) {
  await requireApiAdmin();
  const input = parseNewCustomer(await readJson(request));
  return Response.json(customers.createCustomer(input), { status: 201 });
}
