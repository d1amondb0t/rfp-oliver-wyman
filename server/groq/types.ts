import type { ZodType } from "zod";
import type { LlmCallContext } from "../llm-calls/types";

export type StructuredRequest<T> = {
  name: string;
  log: LlmCallContext;
  systemPrompt: string;
  userMessage: string;
  jsonSchema: Record<string, unknown>;
  validator: ZodType<T>;
};

export type AttemptResult<T> = { ok: true; value: T } | { ok: false; reason: string };
