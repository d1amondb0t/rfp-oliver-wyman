import "server-only";
import { ApiError } from "./api-error";

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => {
    throw new ApiError(400, "Body must be valid JSON");
  });
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new ApiError(400, "Body must be a JSON object");
  }
  return body;
}

export async function readFormData(request: Request): Promise<FormData> {
  return request.formData().catch(() => {
    throw new ApiError(400, "Body must be multipart/form-data");
  });
}
