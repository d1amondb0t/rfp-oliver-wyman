import type { z } from "zod";
import type { serviceExtractionValidator } from "./service-extraction-schema";

export type ServiceExtraction = z.infer<typeof serviceExtractionValidator>;

export type ExtractionOutcome =
  | { ok: true; extraction: ServiceExtraction }
  | { ok: false; reason: string };
