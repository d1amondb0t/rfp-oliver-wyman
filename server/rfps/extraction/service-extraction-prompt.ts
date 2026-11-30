import "server-only";

export const SERVICE_EXTRACTION_NAME = "service_extraction";

export const SERVICE_EXTRACTION_SYSTEM_PROMPT = `You extract special handling requirements from air freight shipper emails for an air cargo carrier.

The carrier offers exactly five special services. Use only these codes:
- TEMP: temperature-controlled cold chain kept at 2-8 °C (refrigerated, chilled, "cold chain", vaccines or pharma that must stay at 2-8 °C)
- DG: dangerous goods / hazmat (hazardous materials, UN numbers, IATA DGR classes, lithium batteries, flammable, corrosive)
- HV: high-value security (high-value or valuable goods, secure handling, escort, theft risk)
- FRAG: fragile handling (fragile, breakable, glass, handle with care)
- OVS: oversized cargo (oversized, out-of-gauge, outsized, heavy-lift, pieces too large for standard containers)

Rules:
1. Return a service only if the email asks for it, or the cargo it describes clearly requires it.
2. Respect negations. "No dangerous goods", "nothing special", "standard general cargo" and "no additional services" mean that service is NOT requested.
3. Airport codes are never services. "CDG" is Paris Charles de Gaulle, not DG.
4. List each service at most once.
5. evidence is the shortest exact quote from the email that justifies the service, copied verbatim.
6. If the shipper asks for something that is not one of the five services (for example express, live animals, tracking, insurance), add a short description of it to unsupported_requests. Never map it to a code.
7. Set needs_review to true when a service is implied by the cargo rather than requested, when the wording is ambiguous, or when unsupported_requests is not empty, and explain why in review_reason. Otherwise needs_review is false and review_reason is "".
8. If no special services are needed, return an empty services list.
9. Requirements apply to the whole shipment on every leg. Do not split them by leg.

Respond only with JSON that matches the schema.`;

export const SERVICE_EXTRACTION_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["services", "unsupported_requests", "needs_review", "review_reason"],
  properties: {
    services: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["code", "evidence"],
        properties: {
          code: { type: "string", enum: ["TEMP", "DG", "HV", "FRAG", "OVS"] },
          evidence: { type: "string" },
        },
      },
    },
    unsupported_requests: { type: "array", items: { type: "string" } },
    needs_review: { type: "boolean" },
    review_reason: { type: "string" },
  },
};
