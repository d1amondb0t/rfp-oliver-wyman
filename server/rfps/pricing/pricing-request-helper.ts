import "server-only";
import type { LaneDetail, RfpDetail } from "../types";
import { formatAirportSequence, formatPricePerTon } from "./price-format-helper";
import { fulfilledServices, unfulfilledServices } from "./price-formula-helper";
import type { EmailDraft, LanePrice } from "./types";

export function buildPricingRequest(rfp: RfpDetail, lanes: LaneDetail[]): EmailDraft {
  return {
    subject: `Pricing request: RFP #${rfp.id} for ${rfp.customer.name}`,
    body: [
      "Hi Pricing team,",
      "",
      `Please recommend a price per ton for each lane below. ${rfp.customer.name} sent RFP #${rfp.id}.`,
      "",
      ...lanes.map(describeLane),
      "Thanks,",
      "RFP Response Team",
    ].join("\n"),
  };
}

export function buildReplyInstructions(request: EmailDraft, prices: LanePrice[]): string {
  return [
    "Pricing request you are replying to:",
    `Subject: ${request.subject}`,
    request.body,
    "",
    "Prices to recommend (copy each price exactly as written):",
    ...prices.map(
      (price) => `- Line ${price.lineNo}, ${price.origin} to ${price.destination}: ${formatPricePerTon(price.pricePerTon)}`,
    ),
  ].join("\n");
}

function describeLane(lane: LaneDetail): string {
  const airports = [lane.legs[0].origin, ...lane.legs.map((leg) => leg.destination)];
  const unmet = unfulfilledServices(lane);
  return [
    `Line ${lane.lineNo}: ${lane.origin} to ${lane.destination}`,
    `  Tons: ${lane.tons}`,
    `  Route: ${formatAirportSequence(airports)} (${lane.totalDays} days, customer max ${lane.maxTransitDays})`,
    `  Special services on every leg: ${fulfilledServices(lane).join(", ") || "none"}`,
    ...(unmet.length ? [`  Requested but not offered on this route: ${unmet.join(", ")}`] : []),
    "",
  ].join("\n");
}
