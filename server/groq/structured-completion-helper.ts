import "server-only";
import { BadRequestError } from "groq-sdk";
import type { ZodType } from "zod";
import { getGroqClient, groqModel } from "./groq-client";
import type { AttemptResult, StructuredRequest } from "./types";

export async function attemptStructuredCompletion<T>(request: StructuredRequest<T>): Promise<AttemptResult<T>> {
  const content = await requestContent(request).catch(rejectedSchemaOrThrow);
  if (content === null) return { ok: false, reason: "Groq rejected the generation for not matching the schema" };
  return validateContent(content, request.validator);
}

async function requestContent<T>(request: StructuredRequest<T>): Promise<string> {
  const completion = await getGroqClient().chat.completions.create({
    model: groqModel(),
    temperature: 1,
    top_p: 1,
    max_completion_tokens: 2048,
    reasoning_effort: "medium",
    messages: [
      { role: "system", content: request.systemPrompt },
      { role: "user", content: request.userMessage },
    ],
    response_format: {
      type: "json_schema",
      json_schema: { name: request.name, strict: true, schema: request.jsonSchema },
    },
  });
  return completion.choices[0]?.message.content ?? "";
}

function rejectedSchemaOrThrow(error: unknown): null {
  if (error instanceof BadRequestError && errorCode(error) === "json_validate_failed") return null;
  throw error;
}

function errorCode(error: BadRequestError) {
  return (error.error as { error?: { code?: string } } | undefined)?.error?.code;
}

function validateContent<T>(content: string, validator: ZodType<T>): AttemptResult<T> {
  const json = parseJson(content);
  if (json === undefined) return { ok: false, reason: "response is not valid JSON" };
  const result = validator.safeParse(json);
  if (!result.success) return { ok: false, reason: result.error.issues.map(describeIssue).join("; ") };
  return { ok: true, value: result.data };
}

function parseJson(content: string): unknown {
  try {
    return JSON.parse(content);
  } catch {
    return undefined;
  }
}

function describeIssue(issue: { path: PropertyKey[]; message: string }) {
  return issue.path.length ? `${issue.path.join(".")}: ${issue.message}` : issue.message;
}
