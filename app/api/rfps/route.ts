import { withApiErrors } from "@/server/http/api-error";
import { readFormData } from "@/server/http/request-helper";
import { parseNewRfp } from "@/server/rfps/rfp-input-helper";
import { createRfp } from "@/server/rfps/rfps";

export const POST = withApiErrors(async (request: Request) => {
  const input = await parseNewRfp(await readFormData(request));
  return Response.json(await createRfp(input), { status: 202 });
});
