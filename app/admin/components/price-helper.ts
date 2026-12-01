import type { LaneDetail } from "@/server/rfps/types";

export function totalPrice(lanes: LaneDetail[]) {
  return lanes.reduce((total, lane) => total + Math.round((lane.pricePerTon ?? 0) * lane.tons), 0);
}
