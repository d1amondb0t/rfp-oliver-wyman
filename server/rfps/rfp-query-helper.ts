import "server-only";
import { groupBy } from "../shared/collection-helper";
import type { ServiceCode } from "../db/types";
import type { LaneDetail, LaneSummary, RfpSummary, RouteLeg } from "./types";

type PriceRow = { laneId: number; pricePerTon: number };

type LaneRow = LaneSummary & { rfpId: number };
type LegRow = Omit<RouteLeg, "services"> & { laneId: number; services: ServiceCode[] | null };

export function attachLanes(rfps: Omit<RfpSummary, "lanes">[], laneRows: LaneRow[]): RfpSummary[] {
  const lanesByRfp = groupBy(laneRows, (lane) => lane.rfpId);
  return rfps.map((rfp) => ({ ...rfp, lanes: lanesByRfp.get(rfp.id) ?? [] }));
}

export function attachLegsAndPrices(
  laneRows: Omit<LaneDetail, "legs" | "pricePerTon">[],
  legRows: LegRow[],
  priceRows: PriceRow[],
): LaneDetail[] {
  const legsByLane = groupBy(legRows, (leg) => leg.laneId);
  const latestPriceByLane = new Map(priceRows.map((row) => [row.laneId, row.pricePerTon]));
  return laneRows.map((lane) => ({
    ...lane,
    legs: (legsByLane.get(lane.id) ?? []).map(toRouteLeg),
    pricePerTon: latestPriceByLane.get(lane.id) ?? null,
  }));
}

function toRouteLeg(row: LegRow): RouteLeg {
  return { ...row, services: row.services ?? [] };
}
