import type { ReactNode } from "react";
import type { LaneDetail, RfpDetail } from "@/server/rfps/types";
import { EmptyState } from "./empty-state";
import { formatDays, formatTimestamp, formatTons } from "./format-helper";
import { LaneLabel } from "./lane-label";
import { Panel } from "./panel";
import { RfpStatusBadge } from "./rfp-status-badge";
import { ServiceList } from "./service-list";

export function RequestPanel({ rfp }: { rfp: RfpDetail }) {
  return (
    <Panel title="Request">
      <dl className="grid gap-4 text-sm sm:grid-cols-3">
        <Field label="Customer">
          <p className="font-medium text-zinc-900">{rfp.customer.name}</p>
          <p className="text-zinc-500">{rfp.customer.email}</p>
        </Field>
        <Field label="Status">
          <RfpStatusBadge status={rfp.status} />
        </Field>
        <Field label="Received">{formatTimestamp(rfp.receivedAt)}</Field>
      </dl>
      <h3 className="mt-6 mb-2 text-sm font-semibold text-zinc-900">Lanes</h3>
      <LaneTable lanes={rfp.lanes} />
      <h3 className="mt-6 mb-2 text-sm font-semibold text-zinc-900">
        Shipper email
        {rfp.sourceFile && <span className="ml-2 font-normal text-zinc-500">from {rfp.sourceFile}</span>}
      </h3>
      {rfp.rawEmail ? (
        <pre className="max-h-96 overflow-auto rounded-md bg-zinc-50 p-4 font-sans text-sm whitespace-pre-wrap text-zinc-800 ring-1 ring-zinc-200">
          {rfp.rawEmail}
        </pre>
      ) : (
        <EmptyState title="No email text was received with this RFP" />
      )}
    </Panel>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-zinc-500">{label}</dt>
      <dd className="mt-1 text-zinc-800">{children}</dd>
    </div>
  );
}

function LaneTable({ lanes }: { lanes: LaneDetail[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-200 text-xs uppercase tracking-wide text-zinc-500">
          <tr>
            <th className="py-2 pr-3 font-medium">Line</th>
            <th className="py-2 pr-3 font-medium">Lane</th>
            <th className="py-2 pr-3 font-medium">Tons</th>
            <th className="py-2 pr-3 font-medium">Max transit</th>
            <th className="py-2 font-medium">Requested services</th>
          </tr>
        </thead>
        <tbody>
          {lanes.map((lane) => (
            <tr key={lane.id} className="border-b border-zinc-100 last:border-0">
              <td className="py-2 pr-3 tabular-nums">{lane.lineNo}</td>
              <td className="py-2 pr-3">
                <LaneLabel origin={lane.origin} destination={lane.destination} />
              </td>
              <td className="py-2 pr-3 tabular-nums">{formatTons(lane.tons)}</td>
              <td className="py-2 pr-3 whitespace-nowrap">{formatDays(lane.maxTransitDays)}</td>
              <td className="py-2">
                {lane.requirements ? (
                  <ServiceList services={lane.requirements.map((requirement) => requirement.service)} />
                ) : (
                  <span className="text-zinc-500">Not extracted yet</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
