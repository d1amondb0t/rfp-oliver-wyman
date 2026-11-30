import "server-only";
import { requestStructuredJson } from "../../groq/structured-completion";
import {
  SERVICE_EXTRACTION_JSON_SCHEMA,
  SERVICE_EXTRACTION_NAME,
  SERVICE_EXTRACTION_SYSTEM_PROMPT,
} from "./service-extraction-prompt";
import { serviceExtractionValidator } from "./service-extraction-schema";
import type { ExtractionOutcome, ServiceExtraction } from "./types";

export async function tryExtractServices(shipperEmail: string): Promise<ExtractionOutcome> {
  try {
    return { ok: true, extraction: await extractServices(shipperEmail) };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.error(`[extraction] service extraction failed: ${reason}`);
    return { ok: false, reason };
  }
}

export function extractServices(shipperEmail: string): Promise<ServiceExtraction> {
  return requestStructuredJson({
    name: SERVICE_EXTRACTION_NAME,
    systemPrompt: SERVICE_EXTRACTION_SYSTEM_PROMPT,
    userMessage: shipperEmail,
    jsonSchema: SERVICE_EXTRACTION_JSON_SCHEMA,
    validator: serviceExtractionValidator,
  });
}
