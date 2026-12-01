import "server-only";
import { parseIdParam } from "../api/router-helper";
import type { RouteParams } from "../api/types";
import { requireApiAdmin, requireApiCustomer, requireApiUser } from "../auth/current-user";
import { readFormData, readJson } from "../http/request-helper";
import * as pricing from "../rfps/pricing/pricing";
import { parseQuoteDraft, parseQuoteResponse } from "../rfps/quotes/quote-input-helper";
import * as quotes from "../rfps/quotes/quotes";
import { parseNewRfp } from "../rfps/rfp-input-helper";
import { createRfp } from "../rfps/rfps";

export async function submitRfp(request: Request) {
  const user = await requireApiUser();
  const input = await parseNewRfp(await readFormData(request), user);
  return Response.json(await createRfp(input), { status: 202 });
}

export async function requestPricing(_request: Request, params: RouteParams) {
  await requireApiAdmin();
  const rfpId = parseRfpId(params);
  return Response.json(await pricing.requestPricing(rfpId));
}

export async function saveQuoteDraft(request: Request, params: RouteParams) {
  await requireApiAdmin();
  const rfpId = parseRfpId(params);
  return Response.json(quotes.saveQuoteDraft(rfpId, parseQuoteDraft(await readJson(request))));
}

export async function sendQuote(request: Request, params: RouteParams) {
  await requireApiAdmin();
  const rfpId = parseRfpId(params);
  return Response.json(quotes.sendQuote(rfpId, parseQuoteDraft(await readJson(request))));
}

export async function respondToQuote(request: Request, params: RouteParams) {
  const user = await requireApiCustomer();
  const rfpId = parseRfpId(params);
  return Response.json(quotes.respondToQuote(rfpId, user.customerId, parseQuoteResponse(await readJson(request))));
}

function parseRfpId(params: RouteParams) {
  return parseIdParam(params.id, `RFP ${params.id} does not exist`);
}
