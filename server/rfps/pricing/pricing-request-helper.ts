import "server-only";
import type { LaneDetail, RfpDetail } from "../types";
import { describePriceBreakdown } from "./price-breakdown-helper";
import { formatAirportSequence, routeAirports } from "./price-format-helper";
import { fulfilledServices, unfulfilledServices } from "./price-formula-helper";
import type { EmailDraft, PriceBreakdown } from "./types";

export function buildPricingRequest(rfp: RfpDetail, lanes: LaneDetail[]): EmailDraft {
  return {
    subject: `Pricing request: RFP #${rfp.id} for ${rfp.customer.name}`,
    body: [
      "Hi Pricing team,",
      "",
      `${rfp.customer.name} sent RFP #${rfp.id}. Please recommend a price per ton for every leg of each route below,`,
      "and give the lane rate, the lane total for the tonnage and the total for all lanes.",
      "",
      ...lanes.map(describeLane),
      "Thanks,",
      "RFP Response Team",
    ].join("\n"),
  };
}

export function buildReplyInstructions(request: EmailDraft, prices: PriceBreakdown): string {
  return [
    "Pricing request you are replying to:",
    `Subject: ${request.subject}`,
    request.body,
    "",
    "Prices to recommend (copy every figure exactly as written, in this order):",
    ...describePriceBreakdown(prices),
  ].join("\n");
}

function describeLane(lane: LaneDetail): string {
  const unmet = unfulfilledServices(lane);
  return [
    `Line ${lane.lineNo}: ${lane.origin} to ${lane.destination}`,
    `  Tons: ${lane.tons}`,
    `  Route: ${formatAirportSequence(routeAirports(lane.legs))} (${lane.totalDays} days, customer max ${lane.maxTransitDays})`,
    ...lane.legs.map(
      (leg) => `  Leg ${leg.position}: ${leg.origin} to ${leg.destination}, ${leg.transitDays ?? "?"} days`,
    ),
    `  Special services on every leg: ${fulfilledServices(lane).join(", ") || "none"}`,
    ...(unmet.length ? [`  Requested but not offered on this route: ${unmet.join(", ")}`] : []),
    "",
  ].join("\n");
}
