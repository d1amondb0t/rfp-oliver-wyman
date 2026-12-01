import type { RfpDetail } from "@/server/rfps/types";
import { EmailMessage } from "./email-message";
import { EmptyState } from "./empty-state";
import { Panel } from "./panel";
import { PriceTable } from "./price-table";
import { PricingRequestButton } from "./pricing-request-button";

export function ResponsePanel({ rfp }: { rfp: RfpDetail }) {
  const pricingMessages = rfp.messages.filter((message) => message.counterparty === "pricing_team");
  return (
    <Panel title="Pricing team">
      {pricingMessages.length > 0 ? (
        <div className="space-y-4">
          <PriceTable lanes={rfp.lanes} />
          {pricingMessages.map((message) => (
            <EmailMessage key={message.id} message={message} />
          ))}
          {rfp.status.code === "priced" && (
            <p className="text-sm text-zinc-600">Edit and send the quote in “Quote to customer” below.</p>
          )}
        </div>
      ) : (
        <NoPricingYet rfp={rfp} />
      )}
    </Panel>
  );
}

function NoPricingYet({ rfp }: { rfp: RfpDetail }) {
  if (rfp.status.code !== "awaiting_pricing") {
    return (
      <EmptyState title="Pricing not requested yet">
        The Pricing team can be asked once the lanes are routed and the RFP is awaiting pricing.
      </EmptyState>
    );
  }
  return (
    <div className="space-y-3">
      <EmptyState title="Pricing not requested yet">
        Sending the request emails the routed lanes to the Pricing team. Their reply appears here.
      </EmptyState>
      <PricingRequestButton rfpId={rfp.id} />
    </div>
  );
}
