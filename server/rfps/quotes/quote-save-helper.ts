import "server-only";
import { eq, sql } from "drizzle-orm";
import type { Db, DbWriter } from "../../db/client";
import { messages, quotes } from "../../db/schema";
import type { EmailDraft } from "../pricing/types";
import { setRfpStatus } from "../rfp-intake-helper";
import type { QuoteResponse } from "../types";

export function updateQuoteDraft(db: DbWriter, quoteId: number, draft: EmailDraft) {
  db.update(quotes)
    .set({ ...draft, updatedAt: sql`CURRENT_TIMESTAMP` })
    .where(eq(quotes.id, quoteId))
    .run();
}

export function saveSentQuote(db: Db, rfpId: number, quoteId: number, draft: EmailDraft) {
  db.transaction((tx) => {
    const message = tx
      .insert(messages)
      .values({ rfpId, direction: "outbound", counterparty: "customer", ...draft })
      .returning({ id: messages.id })
      .get();
    updateQuoteDraft(tx, quoteId, draft);
    tx.update(quotes).set({ sentMessageId: message.id }).where(eq(quotes.id, quoteId)).run();
    setRfpStatus(tx, rfpId, "quote_sent");
  });
}

export function saveQuoteResponse(db: Db, rfpId: number, quoteSubject: string, response: QuoteResponse) {
  db.transaction((tx) => {
    tx.insert(messages)
      .values({
        rfpId,
        direction: "inbound",
        counterparty: "customer",
        subject: `Re: ${quoteSubject}`,
        body: responseBody(response),
      })
      .run();
    setRfpStatus(tx, rfpId, response.decision === "accept" ? "accepted" : "rejected");
  });
}

function responseBody(response: QuoteResponse) {
  const verdict = response.decision === "accept" ? "We accept your quote." : "We reject your quote.";
  return response.comment ? `${verdict}\n\n${response.comment}` : verdict;
}
