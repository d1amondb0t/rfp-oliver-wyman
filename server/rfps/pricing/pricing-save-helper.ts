import "server-only";
import type { Db } from "../../db/client";
import { lanePrices, messages } from "../../db/schema";
import { setRfpStatus } from "../rfp-intake-helper";
import type { EmailDraft, LanePrice, PricingReply } from "./types";

export function savePricingExchange(
  db: Db,
  rfpId: number,
  request: EmailDraft,
  reply: PricingReply,
  prices: LanePrice[],
) {
  db.transaction((tx) => {
    tx.insert(messages).values({ rfpId, direction: "outbound", counterparty: "pricing_team", ...request }).run();
    const replyMessage = tx
      .insert(messages)
      .values({ rfpId, direction: "inbound", counterparty: "pricing_team", ...reply })
      .returning({ id: messages.id })
      .get();
    tx.insert(lanePrices)
      .values(prices.map((price) => ({ laneId: price.laneId, messageId: replyMessage.id, pricePerTon: price.pricePerTon })))
      .run();
    setRfpStatus(tx, rfpId, "priced");
  });
}
