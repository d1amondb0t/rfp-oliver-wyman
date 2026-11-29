import { groupBy } from "../shared/collection-helper";
import type { ServiceCode } from "../db/types";
import type { LaneDetail, LaneSummary, RfpSummary, RouteLeg } from "./types";

type LaneRow = LaneSummary & { rfpId: number };
type LegRow = Omit<RouteLeg, "services"> & { laneId: number; services: ServiceCode[] | null };

export function attachLanes(rfps: Omit<RfpSummary, "lanes">[], laneRows: LaneRow[]): RfpSummary[] {
  const lanesByRfp = groupBy(laneRows, (lane) => lane.rfpId);
  return rfps.map((rfp) => ({ ...rfp, lanes: lanesByRfp.get(rfp.id) ?? [] }));
}

export function attachLegs(laneRows: Omit<LaneDetail, "legs">[], legRows: LegRow[]): LaneDetail[] {
  const legsByLane = groupBy(legRows, (leg) => leg.laneId);
  return laneRows.map((lane) => ({ ...lane, legs: (legsByLane.get(lane.id) ?? []).map(toRouteLeg) }));
}

function toRouteLeg(row: LegRow): RouteLeg {
  return { ...row, services: row.services ?? [] };
}
