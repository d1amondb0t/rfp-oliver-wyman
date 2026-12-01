import type { z } from "zod";
import type { RfpStatusCode } from "../../db/types";
import type { pricingReplyShape } from "./pricing-reply-schema";

export type EmailDraft = {
  subject: string;
  body: string;
};

export type PricingReply = z.infer<typeof pricingReplyShape>;

export type LegPrice = {
  position: number;
  origin: string;
  destination: string;
  pricePerTon: number;
};

export type LanePrice = {
  laneId: number;
  lineNo: number;
  origin: string;
  destination: string;
  tons: number;
  legs: LegPrice[];
  pricePerTon: number;
  total: number;
};

export type PriceBreakdown = {
  lanes: LanePrice[];
  total: number;
};

export type PricingResult = {
  rfpId: number;
  status: RfpStatusCode;
  request: EmailDraft;
  reply: PricingReply;
  prices: PriceBreakdown;
  quoteDraft: EmailDraft;
};
