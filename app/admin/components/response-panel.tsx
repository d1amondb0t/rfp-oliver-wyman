import { EmptyState } from "./empty-state";
import { formatTimestamp } from "./format-helper";
import { Panel } from "./panel";
import { StatusBadge } from "./status-badge";
import type { QuoteEmail } from "./types";

export function ResponsePanel({ response }: { response: QuoteEmail | null }) {
  return (
    <Panel
      title="Automatic response"
      aside={response && <StatusBadge label={`Drafted ${formatTimestamp(response.draftedAt)}`} tone="info" />}
    >
      {response ? (
        <div className="space-y-3 text-sm">
          <p>
            <span className="text-zinc-500">Subject: </span>
            <span className="font-medium text-zinc-900">{response.subject}</span>
          </p>
          <pre className="rounded-md bg-zinc-50 p-4 font-sans whitespace-pre-wrap text-zinc-800 ring-1 ring-zinc-200">
            {response.body}
          </pre>
        </div>
      ) : (
        <EmptyState title="Quote email not generated yet">
          It is drafted once the lanes are routed and priced, then waits here for review.
        </EmptyState>
      )}
    </Panel>
  );
}
