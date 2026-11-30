import type { LaneDetail } from "@/server/rfps/types";
import { formatTons, formatUsd } from "./format-helper";
import { LaneLabel } from "./lane-label";

export function PriceTable({ lanes }: { lanes: LaneDetail[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-200 text-xs uppercase tracking-wide text-zinc-500">
          <tr>
            <th className="py-2 pr-3 font-medium">Line</th>
            <th className="py-2 pr-3 font-medium">Lane</th>
            <th className="py-2 pr-3 font-medium">Tons</th>
            <th className="py-2 pr-3 font-medium">Price per ton</th>
            <th className="py-2 font-medium">Lane total</th>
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
              {lane.pricePerTon === null ? (
                <td colSpan={2} className="py-2 text-zinc-500">
                  Not priced (no route)
                </td>
              ) : (
                <>
                  <td className="py-2 pr-3 tabular-nums">{formatUsd(lane.pricePerTon)}</td>
                  <td className="py-2 tabular-nums">{formatUsd(lane.pricePerTon * lane.tons)}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
