import "server-only";
import type { LaneRequirement, ServiceCode } from "../../db/types";
import type { Route } from "../routing/types";
import type { ServiceExtraction } from "./types";

export function toLaneRequirements(extraction: ServiceExtraction, route: Route | null): LaneRequirement[] {
  return extraction.services.map(({ code, evidence }) => ({
    service: code,
    evidence,
    fulfilled: isOfferedOnEveryLeg(code, route),
  }));
}

function isOfferedOnEveryLeg(code: ServiceCode, route: Route | null) {
  return route !== null && route.legs.every((leg) => leg.services.includes(code));
}
