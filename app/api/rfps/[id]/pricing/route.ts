import { requireApiAdmin } from "@/server/auth/current-user";
import { ApiError, withApiErrors } from "@/server/http/api-error";
import { requestPricing } from "@/server/rfps/pricing/pricing";

export const POST = withApiErrors(async (_request: Request, context: RouteContext<"/api/rfps/[id]/pricing">) => {
  await requireApiAdmin();
  const { id } = await context.params;
  const rfpId = Number(id);
  if (!Number.isSafeInteger(rfpId)) throw new ApiError(404, `RFP ${id} does not exist`);
  return Response.json(await requestPricing(rfpId));
});
