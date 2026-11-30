import { logIn } from "@/server/auth/accounts";
import { parseCredentials } from "@/server/auth/auth-input-helper";
import { withApiErrors } from "@/server/http/api-error";
import { readJson } from "@/server/http/request-helper";

export const POST = withApiErrors(async (request: Request) => {
  const credentials = parseCredentials(await readJson(request));
  return Response.json(await logIn(credentials));
});
