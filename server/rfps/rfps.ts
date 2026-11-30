import { getDb } from "../db/client";
import { lanes, rfps } from "../db/schema";
import { extractServices } from "./extraction/extract-services";
import { toLaneRequirements } from "./extraction/requirement-helper";
import { assertReferencesExist } from "./rfp-reference-helper";
import { getFlightGraph } from "./routing/flight-graph-store";
import { saveRoute } from "./routing/save-route";
import type { NewRfp } from "./types";

export async function createRfp(input: NewRfp) {
  const db = getDb();
  assertReferencesExist(db, input);
  const extraction = await extractServices(input.shipperEmail.text);
  const route = getFlightGraph().findFastestRoute(input.origin, input.destination);
  const requirements = toLaneRequirements(extraction, route);
  const rfp = db.transaction((tx) => {
    const created = tx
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
        rfpId: created.id,
        lineNo: 1,
        origin: input.origin,
        destination: input.destination,
        tons: input.tons,
        maxTransitDays: input.maxTransitDays,
        requestText: input.shipperEmail.text,
        requirements,
      })
      .returning({ id: lanes.id })
      .get();
    saveRoute(tx, lane.id, route);
    return created;
  });
  return {
    rfpId: rfp.id,
    status: rfp.status,
    requirements,
    unsupportedRequests: extraction.unsupported_requests,
    needsReview: extraction.needs_review,
    reviewReason: extraction.review_reason,
  };
}
