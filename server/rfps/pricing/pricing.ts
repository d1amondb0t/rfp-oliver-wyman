import "server-only";
import { getDb } from "../../db/client";
import { requestStructuredJson } from "../../groq/structured-completion";
import { ApiError } from "../../http/api-error";
import { getRfpDetail } from "../rfp-queries";
import type { LaneDetail, RfpDetail } from "../types";
import { mockPricePerTon } from "./price-formula-helper";
import { buildPricingRequest, buildReplyInstructions } from "./pricing-request-helper";
import { PRICING_REPLY_JSON_SCHEMA, PRICING_REPLY_NAME, PRICING_REPLY_SYSTEM_PROMPT } from "./pricing-reply-prompt";
import { pricingReplyValidator } from "./pricing-reply-schema";
import { savePricingExchange } from "./pricing-save-helper";
import type { EmailDraft, LanePrice, PricingReply, PricingResult } from "./types";

export async function requestPricing(rfpId: number): Promise<PricingResult> {
  const rfp = getRfpDetail(rfpId);
  if (!rfp) throw new ApiError(404, `RFP ${rfpId} does not exist`);
  const lanes = priceableLanes(rfp);

  const request = buildPricingRequest(rfp, lanes);
  const prices = lanes.map(toMockPrice);
  const reply = await generatePricingReply(request, prices);
  savePricingExchange(getDb(), rfp.id, request, reply, prices);

  return { rfpId: rfp.id, status: "priced", request, reply, prices };
}

function priceableLanes(rfp: RfpDetail): LaneDetail[] {
  if (rfp.status.code !== "awaiting_pricing") {
    throw new ApiError(409, `RFP ${rfp.id} is "${rfp.status.label}"; pricing can only be requested while awaiting pricing`);
  }
  const routed = rfp.lanes.filter((lane) => lane.legs.length > 0);
  if (routed.length === 0) throw new ApiError(409, `RFP ${rfp.id} has no routed lanes to price`);
  return routed;
}

function toMockPrice(lane: LaneDetail): LanePrice {
  return {
    laneId: lane.id,
    lineNo: lane.lineNo,
    origin: lane.origin,
    destination: lane.destination,
    pricePerTon: mockPricePerTon(lane),
  };
}

function generatePricingReply(request: EmailDraft, prices: LanePrice[]): Promise<PricingReply> {
  return requestStructuredJson({
    name: PRICING_REPLY_NAME,
    systemPrompt: PRICING_REPLY_SYSTEM_PROMPT,
    userMessage: buildReplyInstructions(request, prices),
    jsonSchema: PRICING_REPLY_JSON_SCHEMA,
    validator: pricingReplyValidator(prices),
  });
}
