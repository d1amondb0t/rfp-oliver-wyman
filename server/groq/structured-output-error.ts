import "server-only";
import { ApiError } from "../http/api-error";

export class StructuredOutputError extends ApiError {
  constructor(name: string, failures: string[]) {
    super(
      502,
      `Groq did not return valid ${name} output after ${failures.length} attempts`,
      failures.map((reason, index) => ({ field: `attempt ${index + 1}`, message: reason })),
    );
  }
}
