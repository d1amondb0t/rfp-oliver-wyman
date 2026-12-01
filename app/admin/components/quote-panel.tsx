import { canRequestPricing } from "@/server/rfps/pricing/pricing-state-helper";
import type { RfpDetail } from "@/server/rfps/types";
import { EmailMessage } from "./email-message";
import { EmptyState } from "./empty-state";
import { formatUsd } from "./format-helper";
import { Panel } from "./panel";
import { PricingRequestButton } from "./pricing-request-button";
import { QuoteEditor } from "./quote-editor";
import { RfpStatusBadge } from "./rfp-status-badge";

export function QuotePanel({ rfp }: { rfp: RfpDetail }) {
  return (
    <Panel title="Quote to customer" aside={<RfpStatusBadge status={rfp.status} />}>
      <QuoteContent rfp={rfp} />
    </Panel>
  );
}

function QuoteContent({ rfp }: { rfp: RfpDetail }) {
  const customerMessages = rfp.messages.filter((message) => message.counterparty === "customer");
  if (customerMessages.length > 0) {
    return (
      <div className="space-y-4">
        <DecisionNote status={rfp.status.code} />
        {customerMessages.map((message) => (
          <EmailMessage key={message.id} message={message} />
        ))}
      </div>
    );
  }
  if (rfp.status.code === "priced" && rfp.quote) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-zinc-600">
          Review and edit the draft below, then send it. The customer sees it in their portal and can accept or
          reject it. Priced total: <span className="font-semibold text-zinc-900">{formatUsd(rfp.quote.totalPrice)}</span>
        </p>
        <QuoteEditor rfpId={rfp.id} quote={rfp.quote} />
      </div>
    );
  }
  if (rfp.status.code === "priced" && canRequestPricing(rfp)) {
    return (
      <div className="space-y-3">
        <EmptyState title="No quote draft for this RFP">
          It was priced before quotes were added, so it has no per-leg prices or draft. Request pricing again to get
          the full breakdown and an editable quote.
        </EmptyState>
        <PricingRequestButton rfpId={rfp.id} label="Request pricing again" />
      </div>
    );
  }
  return (
    <EmptyState title="No quote yet">A draft quote appears here once the Pricing team has replied.</EmptyState>
  );
}

function DecisionNote({ status }: { status: string }) {
  if (status === "quote_sent") return <p className="text-sm text-zinc-600">Waiting for the customer to accept or reject.</p>;
  if (status === "accepted") return <p className="text-sm font-medium text-emerald-700">The customer accepted the quote.</p>;
  if (status === "rejected") return <p className="text-sm font-medium text-red-700">The customer rejected the quote.</p>;
  return null;
}
