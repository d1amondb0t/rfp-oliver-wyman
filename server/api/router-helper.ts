import "server-only";
import { ApiError } from "../http/api-error";
import type { ApiRoute, RouteParams } from "./types";

export type RouteMatch = { route: ApiRoute; params: RouteParams };

export function findMatches(routes: ApiRoute[], path: string): RouteMatch[] {
  return routes.flatMap((route) => {
    const params = matchPath(route.path, path);
    return params ? [{ route, params }] : [];
  });
}

export function parseIdParam(raw: string, notFoundMessage: string) {
  const id = Number(raw);
  if (!Number.isSafeInteger(id)) throw new ApiError(404, notFoundMessage);
  return id;
}

function matchPath(pattern: string, path: string): RouteParams | null {
  const patternSegments = segmentsOf(pattern);
  const pathSegments = segmentsOf(path);
  if (patternSegments.length !== pathSegments.length) return null;
  const params: RouteParams = {};
  for (const [index, segment] of patternSegments.entries()) {
    const value = pathSegments[index];
    if (segment.startsWith(":")) params[segment.slice(1)] = value;
    else if (segment !== value) return null;
  }
  return params;
}

function segmentsOf(path: string) {
  return path.split("/").filter(Boolean);
}
