import Link from "next/link";
import type { LaneSummary, RfpSummary } from "@/server/rfps/types";
import { EmptyState } from "./empty-state";
import { formatDays, formatTimestamp, formatTons } from "./format-helper";
import { LaneLabel } from "./lane-label";
import { RfpStatusBadge } from "./rfp-status-badge";

const headers = ["RFP", "Received", "Status", "Lane", "Tons", "Max transit"];

export function RfpTable({ rfps, basePath }: { rfps: RfpSummary[]; basePath: string }) {
  if (rfps.length === 0) return <EmptyState title="No RFPs from this customer yet" />;
  return (
    <table className="w-full text-left text-sm">
      <thead className="border-b border-zinc-200 text-xs uppercase tracking-wide text-zinc-500">
        <tr>
          {headers.map((header) => (
            <th key={header} scope="col" className="px-3 py-2 font-medium">
              {header}
            </th>
          ))}
        </tr>
      </thead>
      {rfps.map((rfp) => (
        <RfpRows key={rfp.id} rfp={rfp} basePath={basePath} />
      ))}
    </table>
  );
}

function RfpRows({ rfp, basePath }: { rfp: RfpSummary; basePath: string }) {
  const rowSpan = Math.max(rfp.lanes.length, 1);
  const [first, ...rest] = rfp.lanes;
  return (
    <tbody className="border-b border-zinc-100 last:border-0">
      <tr className="align-top">
        <td rowSpan={rowSpan} className="px-3 py-2">
          <Link href={`${basePath}/${rfp.id}`} className="font-medium text-sky-700 hover:underline">
            #{rfp.id}
          </Link>
        </td>
        <td rowSpan={rowSpan} className="px-3 py-2 whitespace-nowrap text-zinc-600">
          {formatTimestamp(rfp.receivedAt)}
        </td>
        <td rowSpan={rowSpan} className="px-3 py-2">
          <RfpStatusBadge status={rfp.status} />
        </td>
        {first ? <LaneCells lane={first} /> : <td colSpan={3} className="px-3 py-2 text-zinc-500">No lanes</td>}
      </tr>
      {rest.map((lane) => (
        <tr key={lane.id}>
          <LaneCells lane={lane} />
        </tr>
      ))}
    </tbody>
  );
}

function LaneCells({ lane }: { lane: LaneSummary }) {
  return (
    <>
      <td className="px-3 py-2">
        <LaneLabel origin={lane.origin} destination={lane.destination} />
      </td>
      <td className="px-3 py-2 tabular-nums">{formatTons(lane.tons)}</td>
      <td className="px-3 py-2 whitespace-nowrap">{formatDays(lane.maxTransitDays)}</td>
    </>
  );
}
