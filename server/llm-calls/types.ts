import type { LlmCallType } from "../db/types";

export type LlmCallContext = {
  callType: LlmCallType;
  rfpId: number;
};

export type NewLlmCall = LlmCallContext & {
  systemPrompt: string;
  userPrompt: string;
  output: string | null;
  error: string | null;
};

export type LlmCallEntry = NewLlmCall & {
  id: number;
  createdAt: string;
  customer: { id: number; name: string };
};
