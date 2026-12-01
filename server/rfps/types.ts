import type {
  LaneRequirement,
  MessageCounterparty,
  MessageDirection,
  RfpStatusCode,
  RouteStatus,
  ServiceCode,
} from "../db/types";

export type ShipperEmail = {
  text: string;
  fileName: string | null;
};

export type NewRfp = {
  customerId: number;
  origin: string;
  destination: string;
  tons: number;
  maxTransitDays: number;
  shipperEmail: ShipperEmail;
};

export type ReceivedRfp = {
  rfpId: number;
  laneId: number;
};

export type RfpIntakeResult = {
  rfpId: number;
  status: RfpStatusCode;
  requirements: LaneRequirement[];
  unsupportedRequests: string[];
  needsReview: boolean;
  reviewReason: string;
};

export type RfpStatus = {
  code: string;
  label: string;
};

export type LaneSummary = {
  id: number;
  lineNo: number;
  origin: string;
  destination: string;
  tons: number;
  maxTransitDays: number;
};

export type RfpSummary = {
  id: number;
  customerId: number;
  status: RfpStatus;
  receivedAt: string;
  lanes: LaneSummary[];
};

export type RouteLeg = {
  position: number;
  origin: string;
  destination: string;
  transitDays: number | null;
  services: ServiceCode[];
  pricePerTon: number | null;
};

export type LaneDetail = LaneSummary & {
  requirements: LaneRequirement[] | null;
  routeStatus: RouteStatus | null;
  totalDays: number | null;
  legs: RouteLeg[];
  pricePerTon: number | null;
};

export type RfpMessage = {
  id: number;
  direction: MessageDirection;
  counterparty: MessageCounterparty;
  subject: string;
  body: string;
  createdAt: string;
};

export type Quote = {
  id: number;
  subject: string;
  body: string;
  totalPrice: number;
  sentMessageId: number | null;
  updatedAt: string;
};

export type QuoteDecision = "accept" | "reject";

export type QuoteResponse = {
  decision: QuoteDecision;
  comment: string | null;
};

export type RfpDetail = {
  id: number;
  customer: { id: number; name: string; email: string };
  status: RfpStatus;
  receivedAt: string;
  rawEmail: string | null;
  sourceFile: string | null;
  lanes: LaneDetail[];
  messages: RfpMessage[];
  quote: Quote | null;
};
