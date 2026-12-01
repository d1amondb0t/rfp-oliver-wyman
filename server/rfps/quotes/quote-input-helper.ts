import "server-only";
import type { Parsed } from "../../http/types";
import { collectFields, fail, ok, parseText } from "../../http/validation-helper";
import type { EmailDraft } from "../pricing/types";
import type { QuoteDecision, QuoteResponse } from "../types";

const decisions: QuoteDecision[] = ["accept", "reject"];

export function parseQuoteDraft(body: Record<string, unknown>): EmailDraft {
  return collectFields({ subject: parseText(body.subject), body: parseText(body.body) });
}

export function parseQuoteResponse(body: Record<string, unknown>): QuoteResponse {
  return collectFields({ decision: parseDecision(body.decision), comment: parseOptionalText(body.comment) });
}

function parseDecision(raw: unknown): Parsed<QuoteDecision> {
  return decisions.includes(raw as QuoteDecision) ? ok(raw as QuoteDecision) : fail('must be "accept" or "reject"');
}

function parseOptionalText(raw: unknown): Parsed<string | null> {
  if (raw === undefined || raw === null || raw === "") return ok(null);
  if (typeof raw !== "string") return fail("must be text");
  return ok(raw.trim() || null);
}
