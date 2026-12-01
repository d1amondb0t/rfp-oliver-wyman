import Link from "next/link";
import type { LlmCallEntry } from "@/server/llm-calls/types";
import { EmptyState } from "./empty-state";
import { formatTimestamp } from "./format-helper";
import { callTypeLabel, formatLlmOutput } from "./llm-call-helper";
import { StatusBadge } from "./status-badge";

export function LlmCallList({ calls }: { calls: LlmCallEntry[] }) {
  if (calls.length === 0) {
    return <EmptyState title="No LLM calls yet">Calls appear here once an RFP is submitted or priced.</EmptyState>;
  }
  return (
    <div className="space-y-3">
      {calls.map((call) => (
        <LlmCallItem key={call.id} call={call} />
      ))}
    </div>
  );
}

function LlmCallItem({ call }: { call: LlmCallEntry }) {
  return (
    <details className="rounded-lg border border-zinc-200 bg-white">
      <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-5 py-3 text-sm">
        <span className="font-medium text-zinc-900">{callTypeLabel(call.callType)}</span>
        <Link href={`/admin/rfps/${call.rfpId}`} className="text-sky-700 hover:underline">
          RFP #{call.rfpId}
        </Link>
        <span className="text-zinc-600">{call.customer.name}</span>
        {call.error && <StatusBadge label="Failed" tone="danger" />}
        <span className="ml-auto text-zinc-500">{formatTimestamp(call.createdAt)}</span>
      </summary>
      <div className="space-y-4 border-t border-zinc-200 px-5 py-4">
        <CallText title="System prompt" text={call.systemPrompt} />
        <CallText title="User prompt" text={call.userPrompt} />
        {call.output !== null && <CallText title="Output" text={formatLlmOutput(call.output)} />}
        {call.error && <CallText title="Error" text={call.error} />}
      </div>
    </details>
  );
}

function CallText({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <h3 className="mb-1 text-xs font-medium tracking-wide text-zinc-500 uppercase">{title}</h3>
      <pre className="max-h-96 overflow-auto rounded-md bg-zinc-50 p-3 text-xs whitespace-pre-wrap text-zinc-800 ring-1 ring-zinc-200">
        {text}
      </pre>
    </div>
  );
}
