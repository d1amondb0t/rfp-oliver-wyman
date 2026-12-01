import "server-only";
import { getDb } from "../../db/client";
import { requestStructuredJson } from "../../groq/structured-completion";
import { ApiError } from "../../http/api-error";
import { buildQuoteDraft } from "../quotes/quote-draft-helper";
import { getRfpDetail } from "../rfp-queries";
import type { LaneDetail, RfpDetail } from "../types";
import { mockPriceBreakdown } from "./price-formula-helper";
import { canRequestPricing } from "./pricing-state-helper";
import { buildPricingRequest, buildReplyInstructions } from "./pricing-request-helper";
import { PRICING_REPLY_JSON_SCHEMA, PRICING_REPLY_NAME, PRICING_REPLY_SYSTEM_PROMPT } from "./pricing-reply-prompt";
import { pricingReplyValidator } from "./pricing-reply-schema";
import { savePricingExchange } from "./pricing-save-helper";
import type { EmailDraft, PriceBreakdown, PricingReply, PricingResult } from "./types";

export async function requestPricing(rfpId: number): Promise<PricingResult> {
  const rfp = getRfpDetail(rfpId);
  if (!rfp) throw new ApiError(404, `RFP ${rfpId} does not exist`);
  const lanes = priceableLanes(rfp);

  const request = buildPricingRequest(rfp, lanes);
  const prices = mockPriceBreakdown(lanes);
  const reply = await generatePricingReply(rfp.id, request, prices);
  const quoteDraft = buildQuoteDraft(rfp, prices);
  savePricingExchange(getDb(), rfp.id, { request, reply, prices, quoteDraft });

  return { rfpId: rfp.id, status: "priced", request, reply, prices, quoteDraft };
}

function priceableLanes(rfp: RfpDetail): LaneDetail[] {
  if (!canRequestPricing(rfp)) {
    throw new ApiError(
      409,
      `RFP ${rfp.id} is "${rfp.status.label}"; pricing can only be requested while awaiting pricing or priced without a quote`,
    );
  }
  const routed = rfp.lanes.filter((lane) => lane.legs.length > 0);
  if (routed.length === 0) throw new ApiError(409, `RFP ${rfp.id} has no routed lanes to price`);
  return routed;
}

function generatePricingReply(rfpId: number, request: EmailDraft, prices: PriceBreakdown): Promise<PricingReply> {
  return requestStructuredJson({
    name: PRICING_REPLY_NAME,
    log: { callType: "pricing_reply", rfpId },
    systemPrompt: PRICING_REPLY_SYSTEM_PROMPT,
    userMessage: buildReplyInstructions(request, prices),
    jsonSchema: PRICING_REPLY_JSON_SCHEMA,
    validator: pricingReplyValidator(prices),
  });
}
