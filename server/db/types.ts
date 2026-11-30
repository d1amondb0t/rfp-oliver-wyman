export type ServiceCode = "TEMP" | "DG" | "HV" | "FRAG" | "OVS";

export type RouteStatus = "full" | "late" | "missing_services" | "unreachable";

export type RfpStatusCode =
  | "received"
  | "parsed"
  | "routed"
  | "awaiting_pricing"
  | "priced"
  | "quote_sent"
  | "accepted"
  | "rejected"
  | "needs_review";

export type LaneRequirement = {
  service: ServiceCode;
  evidence: string;
  fulfilled: boolean;
};
