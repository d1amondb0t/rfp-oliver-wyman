import type { RfpMessage } from "@/server/rfps/types";
import { formatTimestamp } from "./format-helper";
import { StatusBadge } from "./status-badge";
import type { MessagePerspective } from "./types";

const counterpartyLabels: Record<RfpMessage["counterparty"], string> = {
  pricing_team: "Pricing team",
  customer: "Customer",
};

export function EmailMessage({
  message,
  perspective = "team",
}: {
  message: RfpMessage;
  perspective?: MessagePerspective;
}) {
  const outbound = message.direction === "outbound";
  return (
    <article className="rounded-md ring-1 ring-zinc-200">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-zinc-200 px-4 py-2 text-sm">
        <StatusBadge label={directionLabel(message, perspective)} tone={outbound ? "neutral" : "info"} />
        <span className="font-medium text-zinc-900">{message.subject}</span>
        <span className="ml-auto text-zinc-500">{formatTimestamp(message.createdAt)}</span>
      </header>
      <pre className="max-h-96 overflow-auto bg-zinc-50 p-4 font-sans text-sm whitespace-pre-wrap text-zinc-800">
        {message.body}
      </pre>
    </article>
  );
}

function directionLabel(message: RfpMessage, perspective: MessagePerspective) {
  const outbound = message.direction === "outbound";
  if (perspective === "customer") return outbound ? "From RFP Response Team" : "Your reply";
  const counterparty = counterpartyLabels[message.counterparty];
  return outbound ? `To ${counterparty}` : `From ${counterparty}`;
}
