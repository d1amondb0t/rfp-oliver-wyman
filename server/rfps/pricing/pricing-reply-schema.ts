import "server-only";
import { z } from "zod";
import { quotedFigures } from "./price-breakdown-helper";
import type { PriceBreakdown } from "./types";

export const pricingReplyShape = z.strictObject({
  subject: z.string().trim().min(1, "subject must not be empty"),
  body: z.string().trim().min(1, "body must not be empty"),
});

export function pricingReplyValidator(prices: PriceBreakdown) {
  return pricingReplyShape.superRefine((reply, context) => {
    for (const figure of quotedFigures(prices)) {
      if (!reply.body.includes(figure.text)) {
        context.addIssue({ code: "custom", path: ["body"], message: `${figure.label} must quote "${figure.text}"` });
      }
    }
  });
}
