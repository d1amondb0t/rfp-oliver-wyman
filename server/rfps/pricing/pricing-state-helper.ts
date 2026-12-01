import "server-only";
import type { RfpDetail } from "../types";

export function canRequestPricing(rfp: RfpDetail) {
  return rfp.status.code === "awaiting_pricing" || (rfp.status.code === "priced" && rfp.quote === null);
}
