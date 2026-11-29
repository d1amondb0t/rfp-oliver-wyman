import { getDb } from "../db/client";
import { lanes, rfps } from "../db/schema";
import { assertReferencesExist } from "./rfp-reference-helper";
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
    tx.insert(lanes)
      .values({
        rfpId: rfp.id,
        lineNo: 1,
        origin: input.origin,
        destination: input.destination,
        tons: input.tons,
        maxTransitDays: input.maxTransitDays,
        requestText: input.shipperEmail.text,
      })
      .run();
    return { rfpId: rfp.id, status: rfp.status };
  });
}
