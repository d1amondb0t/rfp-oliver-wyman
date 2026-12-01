import type { LaneDetail } from "@/server/rfps/types";
import { formatTons, formatUsd } from "./format-helper";
import { LaneLabel } from "./lane-label";
import { totalPrice } from "./price-helper";

export function PriceTable({ lanes }: { lanes: LaneDetail[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-200 text-xs uppercase tracking-wide text-zinc-500">
          <tr>
            <th className="py-2 pr-3 font-medium">Line</th>
            <th className="py-2 pr-3 font-medium">Lane / leg</th>
            <th className="py-2 pr-3 font-medium">Tons</th>
            <th className="py-2 pr-3 font-medium">Price per ton</th>
            <th className="py-2 text-right font-medium">Total</th>
          </tr>
        </thead>
        {lanes.map((lane) => (
          <LaneRows key={lane.id} lane={lane} />
        ))}
        <tfoot className="border-t-2 border-zinc-300 font-semibold text-zinc-900">
          <tr>
            <td colSpan={4} className="py-2 pr-3">
              Total for all lanes
            </td>
            <td className="py-2 text-right tabular-nums">{formatUsd(totalPrice(lanes))}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function LaneRows({ lane }: { lane: LaneDetail }) {
  return (
    <tbody className="border-b border-zinc-200 last:border-0">
      <tr className="font-medium text-zinc-900">
        <td className="py-2 pr-3 tabular-nums">{lane.lineNo}</td>
        <td className="py-2 pr-3">
          <LaneLabel origin={lane.origin} destination={lane.destination} />
        </td>
        <td className="py-2 pr-3 tabular-nums">{formatTons(lane.tons)}</td>
        {lane.pricePerTon === null ? (
          <td colSpan={2} className="py-2 font-normal text-zinc-500">
            Not priced (no route)
          </td>
        ) : (
          <>
            <td className="py-2 pr-3 tabular-nums">{formatUsd(lane.pricePerTon)}</td>
            <td className="py-2 text-right tabular-nums">{formatUsd(lane.pricePerTon * lane.tons)}</td>
          </>
        )}
      </tr>
      {lane.legs.map((leg) => (
        <tr key={leg.position} className="text-zinc-600">
          <td />
          <td className="py-1 pr-3 pl-4">
            Leg {leg.position}: <LaneLabel origin={leg.origin} destination={leg.destination} />
          </td>
          <td />
          <td className="py-1 pr-3 tabular-nums">{leg.pricePerTon === null ? "–" : formatUsd(leg.pricePerTon)}</td>
          <td />
        </tr>
      ))}
    </tbody>
  );
}
