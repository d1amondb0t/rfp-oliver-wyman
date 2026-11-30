import "server-only";
import { attemptStructuredCompletion } from "./structured-completion-helper";
import { StructuredOutputError } from "./structured-output-error";
import type { StructuredRequest } from "./types";

export const MAX_ATTEMPTS = 3;

export async function requestStructuredJson<T>(request: StructuredRequest<T>): Promise<T> {
  const failures: string[] = [];
  while (failures.length < MAX_ATTEMPTS) {
    const result = await attemptStructuredCompletion(request);
    if (result.ok) return result.value;
    console.warn(`[groq] ${request.name} attempt ${failures.length + 1} failed: ${result.reason}`);
    failures.push(result.reason);
  }
  throw new StructuredOutputError(request.name, failures);
}
