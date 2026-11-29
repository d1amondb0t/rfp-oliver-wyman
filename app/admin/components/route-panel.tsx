import type { LaneDetail, RouteLeg } from "@/server/rfps/types";
import { EmptyState } from "./empty-state";
import { formatDays } from "./format-helper";
import { LaneLabel } from "./lane-label";
import { Panel } from "./panel";
import { ServiceList } from "./service-list";
import { StatusBadge } from "./status-badge";
import { routeStatusBadge } from "./status-helper";

export function RoutePanel({ lanes }: { lanes: LaneDetail[] }) {
  return (
    <Panel title="Recommended route">
      <div className="space-y-6">
        {lanes.map((lane) => (
          <LaneRoute key={lane.id} lane={lane} />
        ))}
      </div>
    </Panel>
  );
}

function LaneRoute({ lane }: { lane: LaneDetail }) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className="font-semibold text-zinc-900">Line {lane.lineNo}</span>
        <LaneLabel origin={lane.origin} destination={lane.destination} />
        {lane.routeStatus && <StatusBadge {...routeStatusBadge(lane.routeStatus)} />}
        {lane.totalDays !== null && (
          <span className="text-zinc-600">
            {formatDays(lane.totalDays)} total, max {formatDays(lane.maxTransitDays)}
          </span>
        )}
      </div>
      {lane.legs.length > 0 ? <LegTable legs={lane.legs} /> : <EmptyRoute lane={lane} />}
    </div>
  );
}

function EmptyRoute({ lane }: { lane: LaneDetail }) {
  if (lane.routeStatus === "unreachable") {
    return (
      <EmptyState title="No route found">
        No sequence of flights connects {lane.origin} to {lane.destination}.
      </EmptyState>
    );
  }
  return <EmptyState title="Not routed yet">The route appears here once routing has run for this lane.</EmptyState>;
}

function LegTable({ legs }: { legs: RouteLeg[] }) {
  return (
    <div className="overflow-x-auto">
      <p className="mb-2 font-mono text-sm text-zinc-800">
        {[legs[0].origin, ...legs.map((leg) => leg.destination)].join(" → ")}
      </p>
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-200 text-xs uppercase tracking-wide text-zinc-500">
          <tr>
            <th className="py-2 pr-3 font-medium">Leg</th>
            <th className="py-2 pr-3 font-medium">Flight</th>
            <th className="py-2 pr-3 font-medium">Transit</th>
            <th className="py-2 font-medium">Services offered</th>
          </tr>
        </thead>
        <tbody>
          {legs.map((leg) => (
            <tr key={leg.position} className="border-b border-zinc-100 last:border-0">
              <td className="py-2 pr-3 tabular-nums">{leg.position}</td>
              <td className="py-2 pr-3">
                <LaneLabel origin={leg.origin} destination={leg.destination} />
              </td>
              <td className="py-2 pr-3 whitespace-nowrap">
                {leg.transitDays === null ? "Flight not found" : formatDays(leg.transitDays)}
              </td>
              <td className="py-2">
                <ServiceList services={leg.services} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
