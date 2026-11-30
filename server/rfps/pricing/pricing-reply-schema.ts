import "server-only";
import { z } from "zod";
import { formatPricePerTon } from "./price-format-helper";
import type { LanePrice } from "./types";

export const pricingReplyShape = z.strictObject({
  subject: z.string().trim().min(1, "subject must not be empty"),
  body: z.string().trim().min(1, "body must not be empty"),
});

export function pricingReplyValidator(prices: LanePrice[]) {
  return pricingReplyShape.superRefine((reply, context) => {
    for (const price of prices) {
      const expected = formatPricePerTon(price.pricePerTon);
      if (!reply.body.includes(expected)) {
        context.addIssue({ code: "custom", path: ["body"], message: `line ${price.lineNo} must quote "${expected}"` });
      }
    }
  });
}
