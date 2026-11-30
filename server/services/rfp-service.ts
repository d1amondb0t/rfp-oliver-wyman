import "server-only";
import { parseIdParam } from "../api/router-helper";
import type { RouteParams } from "../api/types";
import { requireApiAdmin, requireApiUser } from "../auth/current-user";
import { readFormData } from "../http/request-helper";
import * as pricing from "../rfps/pricing/pricing";
import { parseNewRfp } from "../rfps/rfp-input-helper";
import { createRfp } from "../rfps/rfps";

export async function submitRfp(request: Request) {
  const user = await requireApiUser();
  const input = await parseNewRfp(await readFormData(request), user);
  return Response.json(await createRfp(input), { status: 202 });
}

export async function requestPricing(_request: Request, params: RouteParams) {
  await requireApiAdmin();
  const rfpId = parseIdParam(params.id, `RFP ${params.id} does not exist`);
  return Response.json(await pricing.requestPricing(rfpId));
}
