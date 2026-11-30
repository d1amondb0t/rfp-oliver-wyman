import { getDb } from "../db/client";
import { lanes, rfps } from "../db/schema";
import { assertReferencesExist } from "./rfp-reference-helper";
import { getFlightGraph } from "./routing/flight-graph-store";
import { saveRoute } from "./routing/save-route";
import type { NewRfp } from "./types";

export function createRfp(input: NewRfp) {
  const db = getDb();
  assertReferencesExist(db, input);
  return db.transaction((tx) => {
    const rfp = tx
      .insert(rfps)
      .values({
        customerId: input.customerId,
        rawEmail: input.shipperEmail.text,
        sourceFile: input.shipperEmail.fileName,
      })
      .returning({ id: rfps.id, status: rfps.status })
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
      .returning({ id: lanes.id, origin: lanes.origin, destination: lanes.destination })
      .get();
    const route = getFlightGraph().findFastestRoute(lane.origin, lane.destination);
    saveRoute(tx, lane.id, route);
    return { rfpId: rfp.id, status: rfp.status };
  });
}
