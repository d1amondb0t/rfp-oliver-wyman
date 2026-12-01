import "server-only";
import { groupBy } from "../shared/collection-helper";
import type { ServiceCode } from "../db/types";
import type { LaneDetail, LaneSummary, RfpSummary, RouteLeg } from "./types";

type LanePriceRow = { laneId: number; pricePerTon: number };
type LegPriceRow = LanePriceRow & { position: number };

type LaneRow = LaneSummary & { rfpId: number };
type LegRow = Omit<RouteLeg, "services" | "pricePerTon"> & { laneId: number; services: ServiceCode[] | null };

export function attachLanes(rfps: Omit<RfpSummary, "lanes">[], laneRows: LaneRow[]): RfpSummary[] {
  const lanesByRfp = groupBy(laneRows, (lane) => lane.rfpId);
  return rfps.map((rfp) => ({ ...rfp, lanes: lanesByRfp.get(rfp.id) ?? [] }));
}

export function attachLegsAndPrices(
  laneRows: Omit<LaneDetail, "legs" | "pricePerTon">[],
  legRows: LegRow[],
  lanePriceRows: LanePriceRow[],
  legPriceRows: LegPriceRow[],
): LaneDetail[] {
  const legsByLane = groupBy(legRows, (leg) => leg.laneId);
  const latestLanePrice = new Map(lanePriceRows.map((row) => [row.laneId, row.pricePerTon]));
  const latestLegPrice = new Map(legPriceRows.map((row) => [legKey(row), row.pricePerTon]));
  return laneRows.map((lane) => ({
    ...lane,
    legs: (legsByLane.get(lane.id) ?? []).map((leg) => toRouteLeg(leg, latestLegPrice.get(legKey(leg)) ?? null)),
    pricePerTon: latestLanePrice.get(lane.id) ?? null,
  }));
}

function legKey(row: { laneId: number; position: number }) {
  return `${row.laneId}:${row.position}`;
}

function toRouteLeg(row: LegRow, pricePerTon: number | null): RouteLeg {
  return { ...row, services: row.services ?? [], pricePerTon };
}
