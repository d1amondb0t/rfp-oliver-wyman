import "server-only";
import { getDb } from "../db/client";
import { tryExtractServices } from "./extraction/extract-services";
import { toLaneRequirements } from "./extraction/requirement-helper";
import {
  extractionFailedResult,
  saveParsedLane,
  saveReceivedRfp,
  saveRoutedLane,
  setRfpStatus,
} from "./rfp-intake-helper";
import { assertReferencesExist } from "./rfp-reference-helper";
import { getFlightGraph } from "./routing/flight-graph-store";
import { routeStatusFor } from "./routing/route-status-helper";
import type { NewRfp, RfpIntakeResult } from "./types";

export async function createRfp(input: NewRfp): Promise<RfpIntakeResult> {
  const db = getDb();
  assertReferencesExist(db, input);
  const received = saveReceivedRfp(db, input);

  const outcome = await tryExtractServices(received.rfpId, input.shipperEmail.text);
  if (!outcome.ok) {
    setRfpStatus(db, received.rfpId, "needs_review");
    return extractionFailedResult(received.rfpId, outcome.reason);
  }
  const { extraction } = outcome;
  saveParsedLane(db, received, toLaneRequirements(extraction, null));

  const requiredServices = extraction.services.map(({ code }) => code);
  const route = getFlightGraph().findRouteForLane(input.origin, input.destination, requiredServices);
  const requirements = toLaneRequirements(extraction, route);
  saveRoutedLane(db, received, route, requirements, routeStatusFor(route, requirements, input.maxTransitDays));

  setRfpStatus(db, received.rfpId, "awaiting_pricing");
  return {
    rfpId: received.rfpId,
    status: "awaiting_pricing",
    requirements,
    unsupportedRequests: extraction.unsupported_requests,
    needsReview: extraction.needs_review,
    reviewReason: extraction.review_reason,
  };
}
