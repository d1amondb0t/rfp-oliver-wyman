import type { RouteStatus } from "@/server/db/types";
import type { BadgeTone } from "./types";

const rfpStatusTones: Record<string, BadgeTone> = {
  received: "neutral",
  parsed: "info",
  routed: "info",
  awaiting_pricing: "warning",
  priced: "warning",
  quote_sent: "info",
  accepted: "success",
  rejected: "danger",
  needs_review: "danger",
};

const routeStatuses: Record<RouteStatus, { label: string; tone: BadgeTone }> = {
  full: { label: "Full route", tone: "success" },
  late: { label: "Over deadline", tone: "warning" },
  missing_services: { label: "Missing services", tone: "warning" },
  unreachable: { label: "Unreachable", tone: "danger" },
};

export function rfpStatusTone(code: string): BadgeTone {
  return rfpStatusTones[code] ?? "neutral";
}

export function routeStatusBadge(status: RouteStatus) {
  return routeStatuses[status];
}
