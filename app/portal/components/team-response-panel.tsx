import type { RfpDetail } from "@/server/rfps/types";
import { EmailMessage } from "../../admin/components/email-message";
import { EmptyState } from "../../admin/components/empty-state";
import { Panel } from "../../admin/components/panel";
import { RfpStatusBadge } from "../../admin/components/rfp-status-badge";
import { QuoteDecisionForm } from "./quote-decision-form";

export function TeamResponsePanel({ rfp }: { rfp: RfpDetail }) {
  return (
    <Panel title="Quote from the team" aside={<RfpStatusBadge status={rfp.status} />}>
      {rfp.messages.length > 0 ? (
        <div className="space-y-4">
          {rfp.messages.map((message) => (
            <EmailMessage key={message.id} message={message} perspective="customer" />
          ))}
          {rfp.status.code === "quote_sent" && <QuoteDecisionForm rfpId={rfp.id} />}
        </div>
      ) : (
        <EmptyState title="No quote yet">
          The RFP Response Team is reviewing your lanes. Your quote appears here once the team sends it.
        </EmptyState>
      )}
    </Panel>
  );
}
