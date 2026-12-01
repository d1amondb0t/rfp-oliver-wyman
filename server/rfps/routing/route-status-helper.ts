import "server-only";
import type { LaneRequirement, RouteStatus } from "../../db/types";
import type { Route } from "./types";

export function routeStatusFor(
  route: Route | null,
  requirements: LaneRequirement[],
  maxTransitDays: number,
): RouteStatus {
  if (!route) return "unreachable";
  if (requirements.some((requirement) => !requirement.fulfilled)) return "missing_services";
  if (route.totalDays > maxTransitDays) return "late";
  return "full";
}
