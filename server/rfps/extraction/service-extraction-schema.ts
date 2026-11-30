import "server-only";
import { z } from "zod";

const serviceCode = z.enum(["TEMP", "DG", "HV", "FRAG", "OVS"]);

export const serviceExtractionValidator = z
  .strictObject({
    services: z.array(
      z.strictObject({
        code: serviceCode,
        evidence: z.string().trim().min(1, "evidence must not be empty"),
      }),
    ),
    unsupported_requests: z.array(z.string()),
    needs_review: z.boolean(),
    review_reason: z.string(),
  })
  .refine((extraction) => hasUniqueCodes(extraction.services), {
    message: "each service code must appear at most once",
    path: ["services"],
  });

function hasUniqueCodes(services: { code: string }[]) {
  return new Set(services.map((service) => service.code)).size === services.length;
}
