import "server-only";
import { getDb } from "../../db/client";
import type { RfpStatusCode } from "../../db/types";
import { ApiError } from "../../http/api-error";
import type { EmailDraft } from "../pricing/types";
import { getRfpDetail } from "../rfp-queries";
import type { Quote, QuoteResponse } from "../types";
import { saveQuoteResponse, saveSentQuote, updateQuoteDraft } from "./quote-save-helper";

type QuoteStatusResult = { rfpId: number; status: RfpStatusCode };

export function saveQuoteDraft(rfpId: number, draft: EmailDraft): QuoteStatusResult {
  const quote = loadDraftQuote(rfpId);
  updateQuoteDraft(getDb(), quote.id, draft);
  return { rfpId, status: "priced" };
}

export function sendQuote(rfpId: number, draft: EmailDraft): QuoteStatusResult {
  const quote = loadDraftQuote(rfpId);
  saveSentQuote(getDb(), rfpId, quote.id, draft);
  return { rfpId, status: "quote_sent" };
}

export function respondToQuote(rfpId: number, customerId: number, response: QuoteResponse): QuoteStatusResult {
  const rfp = getRfpDetail(rfpId);
  if (!rfp || rfp.customer.id !== customerId) throw new ApiError(404, `RFP ${rfpId} does not exist`);
  if (rfp.status.code !== "quote_sent" || !rfp.quote) {
    throw new ApiError(409, `RFP ${rfpId} is "${rfp.status.label}"; only a sent quote can be accepted or rejected`);
  }
  saveQuoteResponse(getDb(), rfpId, rfp.quote.subject, response);
  return { rfpId, status: response.decision === "accept" ? "accepted" : "rejected" };
}

function loadDraftQuote(rfpId: number): Quote {
  const rfp = getRfpDetail(rfpId);
  if (!rfp) throw new ApiError(404, `RFP ${rfpId} does not exist`);
  if (rfp.status.code !== "priced" || !rfp.quote) {
    throw new ApiError(409, `RFP ${rfpId} is "${rfp.status.label}"; the quote can only be edited or sent once priced`);
  }
  return rfp.quote;
}
