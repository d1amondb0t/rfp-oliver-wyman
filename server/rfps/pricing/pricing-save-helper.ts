import "server-only";
import type { Db, DbWriter } from "../../db/client";
import { lanePrices, legPrices, messages, quotes } from "../../db/schema";
import { setRfpStatus } from "../rfp-intake-helper";
import type { EmailDraft, PriceBreakdown, PricingReply } from "./types";

type PricingExchange = {
  request: EmailDraft;
  reply: PricingReply;
  prices: PriceBreakdown;
  quoteDraft: EmailDraft;
};

export function savePricingExchange(db: Db, rfpId: number, exchange: PricingExchange) {
  db.transaction((tx) => {
    tx.insert(messages).values({ rfpId, direction: "outbound", counterparty: "pricing_team", ...exchange.request }).run();
    const replyMessage = tx
      .insert(messages)
      .values({ rfpId, direction: "inbound", counterparty: "pricing_team", ...exchange.reply })
      .returning({ id: messages.id })
      .get();
    savePrices(tx, replyMessage.id, exchange.prices);
    tx.insert(quotes).values({ rfpId, ...exchange.quoteDraft, totalPrice: exchange.prices.total }).run();
    setRfpStatus(tx, rfpId, "priced");
  });
}

function savePrices(db: DbWriter, messageId: number, prices: PriceBreakdown) {
  db.insert(lanePrices)
    .values(prices.lanes.map((lane) => ({ laneId: lane.laneId, messageId, pricePerTon: lane.pricePerTon })))
    .run();
  db.insert(legPrices)
    .values(
      prices.lanes.flatMap((lane) =>
        lane.legs.map((leg) => ({ laneId: lane.laneId, position: leg.position, messageId, pricePerTon: leg.pricePerTon })),
      ),
    )
    .run();
}
