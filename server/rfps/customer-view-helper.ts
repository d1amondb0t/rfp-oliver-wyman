import "server-only";
import type { LaneDetail, RfpDetail } from "./types";

export function toCustomerView(rfp: RfpDetail): RfpDetail {
  return {
    ...rfp,
    lanes: rfp.lanes.map(withoutPrices),
    messages: rfp.messages.filter((message) => message.counterparty === "customer"),
    quote: null,
  };
}

function withoutPrices(lane: LaneDetail): LaneDetail {
  return { ...lane, pricePerTon: null, legs: lane.legs.map((leg) => ({ ...leg, pricePerTon: null })) };
}
