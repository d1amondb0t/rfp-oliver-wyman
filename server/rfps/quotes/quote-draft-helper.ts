import "server-only";
import type { ServiceCode } from "../../db/types";
import { formatAirportSequence, formatPricePerTon, formatUsd, routeAirports } from "../pricing/price-format-helper";
import { fulfilledServices, unfulfilledServices } from "../pricing/price-formula-helper";
import type { EmailDraft, LanePrice, PriceBreakdown } from "../pricing/types";
import type { LaneDetail, RfpDetail } from "../types";

const serviceNames: Record<ServiceCode, string> = {
  TEMP: "temperature controlled (2-8 C)",
  DG: "dangerous goods",
  HV: "high-value security",
  FRAG: "fragile handling",
  OVS: "oversized cargo",
};

export function buildQuoteDraft(rfp: RfpDetail, prices: PriceBreakdown): EmailDraft {
  const priceByLane = new Map(prices.lanes.map((lane) => [lane.laneId, lane]));
  return {
    subject: `Quote for RFP #${rfp.id}`,
    body: [
      `Dear ${rfp.customer.name},`,
      "",
      `Thank you for your request for proposal (RFP #${rfp.id}). Here is our quote.`,
      "",
      ...rfp.lanes.flatMap((lane) => describeLane(lane, priceByLane.get(lane.id))),
      `Total for all lanes: ${formatUsd(prices.total)}`,
      "",
      "Please accept or reject this quote in the customer portal.",
      "",
      "Kind regards,",
      "RFP Response Team",
    ].join("\n"),
  };
}

function describeLane(lane: LaneDetail, price: LanePrice | undefined): string[] {
  const heading = `Line ${lane.lineNo}: ${lane.origin} to ${lane.destination}, ${lane.tons} tons`;
  if (!price) return [heading, "  We cannot offer this lane: no route in our network connects these airports.", ""];
  return [
    heading,
    `  Route: ${formatAirportSequence(routeAirports(lane.legs))}`,
    `  ${describeTransit(lane)}`,
    ...describeServices(lane),
    ...price.legs.map(
      (leg) => `  Leg ${leg.position}, ${leg.origin} to ${leg.destination}: ${formatPricePerTon(leg.pricePerTon)}`,
    ),
    `  Rate: ${formatPricePerTon(price.pricePerTon)}`,
    `  Lane total: ${formatUsd(price.total)}`,
    "",
  ];
}

function describeTransit(lane: LaneDetail): string {
  const days = lane.totalDays ?? 0;
  if (days <= lane.maxTransitDays) return `Transit time: ${days} days (your maximum is ${lane.maxTransitDays})`;
  return `Transit time: ${days} days, which is ${days - lane.maxTransitDays} over your maximum of ${lane.maxTransitDays}`;
}

function describeServices(lane: LaneDetail): string[] {
  const met = fulfilledServices(lane);
  const unmet = unfulfilledServices(lane);
  return [
    ...(met.length ? [`  Included on every leg: ${namesOf(met)}`] : []),
    ...(unmet.length ? [`  Not available on this route: ${namesOf(unmet)}`] : []),
  ];
}

function namesOf(codes: ServiceCode[]) {
  return codes.map((code) => serviceNames[code]).join(", ");
}
