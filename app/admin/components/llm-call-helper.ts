import type { LlmCallType } from "@/server/db/types";

const callTypeLabels: Record<LlmCallType, string> = {
  service_extraction: "Service classification",
  pricing_reply: "Pricing team reply",
};

export function callTypeLabel(type: LlmCallType) {
  return callTypeLabels[type];
}

export function formatLlmOutput(output: string) {
  try {
    return JSON.stringify(JSON.parse(output), null, 2);
  } catch {
    return output;
  }
}
