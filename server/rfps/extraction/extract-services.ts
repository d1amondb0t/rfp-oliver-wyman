import { requestStructuredJson } from "../../groq/structured-completion";
import {
  SERVICE_EXTRACTION_JSON_SCHEMA,
  SERVICE_EXTRACTION_NAME,
  SERVICE_EXTRACTION_SYSTEM_PROMPT,
} from "./service-extraction-prompt";
import { serviceExtractionValidator } from "./service-extraction-schema";
import type { ServiceExtraction } from "./types";

export function extractServices(shipperEmail: string): Promise<ServiceExtraction> {
  return requestStructuredJson({
    name: SERVICE_EXTRACTION_NAME,
    systemPrompt: SERVICE_EXTRACTION_SYSTEM_PROMPT,
    userMessage: shipperEmail,
    jsonSchema: SERVICE_EXTRACTION_JSON_SCHEMA,
    validator: serviceExtractionValidator,
  });
}
