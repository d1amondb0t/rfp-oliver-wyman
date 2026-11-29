import type { FieldError } from "./types";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly errors: FieldError[] = [],
  ) {
    super(message);
  }

  toResponse() {
    const body = this.errors.length
      ? { error: this.message, errors: this.errors }
      : { error: this.message };
    return Response.json(body, { status: this.status });
  }
}

export function validationError(errors: FieldError[]) {
  return new ApiError(400, "Invalid request", errors);
}

export function withApiErrors<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>,
) {
  return async (...args: Args) => {
    try {
      return await handler(...args);
    } catch (error) {
      if (error instanceof ApiError) return error.toResponse();
      throw error;
    }
  };
}
