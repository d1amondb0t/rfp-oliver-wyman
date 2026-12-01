"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { postJson } from "@/app/components/api-client-helper";
import { FormError, FormField, inputClasses } from "@/app/components/form-field";
import type { Quote } from "@/server/rfps/types";
import type { QuoteDraftInput } from "./types";

type Action = "save" | "send";

export function QuoteEditor({ rfpId, quote }: { rfpId: number; quote: Quote }) {
  const router = useRouter();
  const [draft, setDraft] = useState<QuoteDraftInput>({ subject: quote.subject, body: quote.body });
  const [pending, setPending] = useState<Action | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [refreshing, startRefresh] = useTransition();

  async function submit(action: Action) {
    setPending(action);
    setError(null);
    setSaved(false);
    const url = action === "send" ? `/api/rfps/${rfpId}/quote/send` : `/api/rfps/${rfpId}/quote`;
    const result = await postJson(url, draft);
    setPending(null);
    if (!result.ok) {
      setError(result.error);
      setFieldErrors(result.fieldErrors);
      return;
    }
    setFieldErrors({});
    setSaved(action === "save");
    startRefresh(() => router.refresh());
  }

  const busy = pending !== null || refreshing;
  return (
    <form onSubmit={(event) => event.preventDefault()} className="space-y-4">
      <FormField id="quote-subject" label="Subject" error={fieldErrors.subject}>
        <input
          id="quote-subject"
          value={draft.subject}
          onChange={(event) => setDraft({ ...draft, subject: event.target.value })}
          aria-invalid={Boolean(fieldErrors.subject)}
          className={inputClasses}
        />
      </FormField>
      <FormField id="quote-body" label="Message" error={fieldErrors.body}>
        <textarea
          id="quote-body"
          value={draft.body}
          onChange={(event) => setDraft({ ...draft, body: event.target.value })}
          aria-invalid={Boolean(fieldErrors.body)}
          rows={Math.min(30, draft.body.split("\n").length + 2)}
          className={`${inputClasses} font-mono`}
        />
      </FormField>
      <FormError message={error} />
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => submit("send")}
          disabled={busy}
          className="rounded-md bg-sky-700 px-4 py-2 text-sm font-medium text-white hover:bg-sky-800 disabled:cursor-wait disabled:opacity-60"
        >
          {pending === "send" ? "Sending…" : "Send to customer"}
        </button>
        <button
          type="button"
          onClick={() => submit("save")}
          disabled={busy}
          className="rounded-md px-4 py-2 text-sm font-medium text-zinc-700 ring-1 ring-zinc-300 hover:bg-zinc-50 disabled:cursor-wait disabled:opacity-60"
        >
          {pending === "save" ? "Saving…" : "Save draft"}
        </button>
        {saved && <p className="text-sm text-emerald-700">Draft saved</p>}
      </div>
    </form>
  );
}
