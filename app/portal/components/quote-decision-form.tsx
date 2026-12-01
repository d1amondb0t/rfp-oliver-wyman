"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { postJson } from "@/app/components/api-client-helper";
import { FormError, FormField, inputClasses } from "@/app/components/form-field";
import type { QuoteDecision } from "@/server/rfps/types";

export function QuoteDecisionForm({ rfpId }: { rfpId: number }) {
  const router = useRouter();
  const [comment, setComment] = useState("");
  const [pending, setPending] = useState<QuoteDecision | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, startRefresh] = useTransition();

  async function respond(decision: QuoteDecision) {
    setPending(decision);
    setError(null);
    const result = await postJson(`/api/rfps/${rfpId}/quote/response`, { decision, comment });
    setPending(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    startRefresh(() => router.refresh());
  }

  const busy = pending !== null || refreshing;
  return (
    <form onSubmit={(event) => event.preventDefault()} className="space-y-3 rounded-md bg-zinc-50 p-4 ring-1 ring-zinc-200">
      <p className="text-sm font-medium text-zinc-900">Do you accept this quote?</p>
      <FormField id="quote-comment" label="Comment (optional)">
        <textarea
          id="quote-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={3}
          className={inputClasses}
        />
      </FormField>
      <FormError message={error} />
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => respond("accept")}
          disabled={busy}
          className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"
        >
          {pending === "accept" ? "Accepting…" : "Accept quote"}
        </button>
        <button
          type="button"
          onClick={() => respond("reject")}
          disabled={busy}
          className="rounded-md bg-white px-4 py-2 text-sm font-medium text-red-700 ring-1 ring-red-300 hover:bg-red-50 disabled:cursor-wait disabled:opacity-60"
        >
          {pending === "reject" ? "Rejecting…" : "Reject quote"}
        </button>
      </div>
    </form>
  );
}
