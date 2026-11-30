import { createAdmin } from "@/server/auth/accounts";
import { assertAdminSetupToken } from "@/server/auth/admin-setup-helper";
import { parseNewAdmin } from "@/server/auth/auth-input-helper";
import { withApiErrors } from "@/server/http/api-error";
import { readJson } from "@/server/http/request-helper";

export const POST = withApiErrors(async (request: Request) => {
  assertAdminSetupToken(request);
  const admin = parseNewAdmin(await readJson(request));
  return Response.json(await createAdmin(admin), { status: 201 });
});
