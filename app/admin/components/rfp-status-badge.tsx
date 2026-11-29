import type { RfpStatus } from "@/server/rfps/types";
import { StatusBadge } from "./status-badge";
import { rfpStatusTone } from "./status-helper";

export function RfpStatusBadge({ status }: { status: RfpStatus }) {
  return <StatusBadge label={status.label} tone={rfpStatusTone(status.code)} />;
}
