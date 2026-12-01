import "server-only";
import { ApiError } from "../http/api-error";
import * as authService from "../services/auth-service";
import * as customerService from "../services/customer-service";
import * as rfpService from "../services/rfp-service";
import { findMatches } from "./router-helper";
import type { ApiRoute } from "./types";

const routes: ApiRoute[] = [
  { method: "POST", path: "/auth/login", handler: authService.login },
  { method: "POST", path: "/auth/logout", handler: authService.logout },
  { method: "POST", path: "/auth/register", handler: authService.register },
  { method: "POST", path: "/admins", handler: authService.createAdmin },
  { method: "POST", path: "/customers", handler: customerService.createCustomer },
  { method: "POST", path: "/rfps", handler: rfpService.submitRfp },
  { method: "POST", path: "/rfps/:id/pricing", handler: rfpService.requestPricing },
  { method: "POST", path: "/rfps/:id/quote", handler: rfpService.saveQuoteDraft },
  { method: "POST", path: "/rfps/:id/quote/send", handler: rfpService.sendQuote },
  { method: "POST", path: "/rfps/:id/quote/response", handler: rfpService.respondToQuote },
];

export async function handleApiRequest(request: Request, segments: string[]): Promise<Response> {
  try {
    return await dispatch(request, `/${segments.join("/")}`);
  } catch (error) {
    if (error instanceof ApiError) return error.toResponse();
    throw error;
  }
}

function dispatch(request: Request, path: string) {
  const matches = findMatches(routes, path);
  if (matches.length === 0) throw new ApiError(404, `No API endpoint at /api${path}`);
  const match = matches.find(({ route }) => route.method === request.method);
  if (!match) {
    const allowed = matches.map(({ route }) => route.method).join(", ");
    throw new ApiError(405, `/api${path} accepts ${allowed}, not ${request.method}`);
  }
  return match.route.handler(request, match.params);
}
