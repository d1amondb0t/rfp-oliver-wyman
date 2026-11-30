import { requireApiUser } from "@/server/auth/current-user";
import { withApiErrors } from "@/server/http/api-error";
import { readFormData } from "@/server/http/request-helper";
import { parseNewRfp } from "@/server/rfps/rfp-input-helper";
import { createRfp } from "@/server/rfps/rfps";

export const POST = withApiErrors(async (request: Request) => {
  const user = await requireApiUser();
  const input = await parseNewRfp(await readFormData(request), user);
  return Response.json(await createRfp(input), { status: 202 });
});
