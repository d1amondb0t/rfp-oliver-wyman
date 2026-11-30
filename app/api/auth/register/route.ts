import { registerCustomer } from "@/server/auth/accounts";
import { parseRegistration } from "@/server/auth/auth-input-helper";
import { withApiErrors } from "@/server/http/api-error";
import { readJson } from "@/server/http/request-helper";

export const POST = withApiErrors(async (request: Request) => {
  const registration = parseRegistration(await readJson(request));
  return Response.json(await registerCustomer(registration), { status: 201 });
});
