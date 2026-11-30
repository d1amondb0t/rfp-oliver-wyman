import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { ApiError } from "../http/api-error";

export function assertAdminSetupToken(request: Request) {
  const expected = process.env.ADMIN_SETUP_TOKEN;
  if (!expected) throw new ApiError(503, "Admin creation is disabled: ADMIN_SETUP_TOKEN is not set on the server");
  const provided = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!timingSafeEqual(digest(provided), digest(expected))) {
    throw new ApiError(401, "Invalid admin setup token");
  }
}

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}
