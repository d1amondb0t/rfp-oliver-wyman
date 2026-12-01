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

export type UserRole = "admin" | "customer";

export type MessageDirection = "outbound" | "inbound";

export type MessageCounterparty = "pricing_team" | "customer";

export type LlmCallType = "service_extraction" | "pricing_reply";

export type LaneRequirement = {
  service: ServiceCode;
  evidence: string;
  fulfilled: boolean;
};
