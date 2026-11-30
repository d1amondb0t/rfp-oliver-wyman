import type { ZodType } from "zod";

export type StructuredRequest<T> = {
  name: string;
  systemPrompt: string;
  userMessage: string;
  jsonSchema: Record<string, unknown>;
  validator: ZodType<T>;
};

export type AttemptResult<T> = { ok: true; value: T } | { ok: false; reason: string };
