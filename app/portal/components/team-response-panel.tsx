import type { RfpDetail } from "@/server/rfps/types";
import { EmailMessage } from "../../admin/components/email-message";
import { EmptyState } from "../../admin/components/empty-state";
import { Panel } from "../../admin/components/panel";
import { PriceTable } from "../../admin/components/price-table";

export function TeamResponsePanel({ rfp }: { rfp: RfpDetail }) {
  return (
    <Panel title="Response from the team">
      {rfp.messages.length > 0 ? (
        <div className="space-y-4">
          <PriceTable lanes={rfp.lanes} />
          {rfp.messages.map((message) => (
            <EmailMessage key={message.id} message={message} />
          ))}
        </div>
      ) : (
        <EmptyState title="No prices yet">
          The RFP Response Team is reviewing your lanes. Prices and messages appear here once the team replies.
        </EmptyState>
      )}
    </Panel>
  );
}
