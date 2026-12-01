import "server-only";
import { formatPricePerTon, formatUsd } from "./price-format-helper";
import type { LanePrice, PriceBreakdown } from "./types";

export type QuotedFigure = { label: string; text: string };

export function describePriceBreakdown(prices: PriceBreakdown): string[] {
  return [...prices.lanes.flatMap(describeLanePrice), `Total for all lanes: ${formatUsd(prices.total)}`];
}

export function quotedFigures(prices: PriceBreakdown): QuotedFigure[] {
  return [
    ...prices.lanes.flatMap((lane) => [
      ...lane.legs.map((leg) => ({
        label: `line ${lane.lineNo} leg ${leg.position}`,
        text: formatPricePerTon(leg.pricePerTon),
      })),
      { label: `line ${lane.lineNo} rate`, text: formatPricePerTon(lane.pricePerTon) },
      { label: `line ${lane.lineNo} total`, text: formatUsd(lane.total) },
    ]),
    { label: "total for all lanes", text: formatUsd(prices.total) },
  ];
}

function describeLanePrice(lane: LanePrice): string[] {
  return [
    `Line ${lane.lineNo}, ${lane.origin} to ${lane.destination} (${lane.tons} tons):`,
    ...lane.legs.map(
      (leg) => `  - Leg ${leg.position}, ${leg.origin} to ${leg.destination}: ${formatPricePerTon(leg.pricePerTon)}`,
    ),
    `  - Lane rate (all legs): ${formatPricePerTon(lane.pricePerTon)}`,
    `  - Lane total for ${lane.tons} tons: ${formatUsd(lane.total)}`,
  ];
}
