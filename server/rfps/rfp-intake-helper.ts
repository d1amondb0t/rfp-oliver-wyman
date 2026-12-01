import "server-only";
import { eq, sql } from "drizzle-orm";
import type { Db, DbWriter } from "../db/client";
import { lanes, rfps } from "../db/schema";
import type { LaneRequirement, RfpStatusCode, RouteStatus } from "../db/types";
import { saveRoute } from "./routing/save-route";
import type { Route } from "./routing/types";
import type { NewRfp, ReceivedRfp, RfpIntakeResult } from "./types";

export function saveReceivedRfp(db: Db, input: NewRfp): ReceivedRfp {
  return db.transaction((tx) => {
    const rfp = tx
      .insert(rfps)
      .values({
        customerId: input.customerId,
        rawEmail: input.shipperEmail.text,
        sourceFile: input.shipperEmail.fileName,
      })
      .returning({ id: rfps.id })
      .get();
    const lane = tx
      .insert(lanes)
      .values({
        rfpId: rfp.id,
        lineNo: 1,
        origin: input.origin,
        destination: input.destination,
        tons: input.tons,
        maxTransitDays: input.maxTransitDays,
        requestText: input.shipperEmail.text,
      })
      .returning({ id: lanes.id })
      .get();
    return { rfpId: rfp.id, laneId: lane.id };
  });
}

export function saveParsedLane(db: Db, received: ReceivedRfp, requirements: LaneRequirement[]) {
  db.transaction((tx) => {
    updateRequirements(tx, received.laneId, requirements);
    setRfpStatus(tx, received.rfpId, "parsed");
  });
}

export function saveRoutedLane(
  db: Db,
  received: ReceivedRfp,
  route: Route | null,
  requirements: LaneRequirement[],
  routeStatus: RouteStatus,
) {
  db.transaction((tx) => {
    saveRoute(tx, received.laneId, route, routeStatus);
    updateRequirements(tx, received.laneId, requirements);
    setRfpStatus(tx, received.rfpId, "routed");
  });
}

export function setRfpStatus(db: DbWriter, rfpId: number, status: RfpStatusCode) {
  db.update(rfps).set({ status, updatedAt: sql`CURRENT_TIMESTAMP` }).where(eq(rfps.id, rfpId)).run();
}

export function extractionFailedResult(rfpId: number, reason: string): RfpIntakeResult {
  return {
    rfpId,
    status: "needs_review",
    requirements: [],
    unsupportedRequests: [],
    needsReview: true,
    reviewReason: `Service extraction failed: ${reason}`,
  };
}

function updateRequirements(db: DbWriter, laneId: number, requirements: LaneRequirement[]) {
  db.update(lanes).set({ requirements }).where(eq(lanes.id, laneId)).run();
}
