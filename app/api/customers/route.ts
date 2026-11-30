import { requireApiAdmin } from "@/server/auth/current-user";
import { parseNewCustomer } from "@/server/customers/customer-input-helper";
import { createCustomer } from "@/server/customers/customers";
import { withApiErrors } from "@/server/http/api-error";
import { readJson } from "@/server/http/request-helper";

export const POST = withApiErrors(async (request: Request) => {
  await requireApiAdmin();
  const input = parseNewCustomer(await readJson(request));
  return Response.json(createCustomer(input), { status: 201 });
});
