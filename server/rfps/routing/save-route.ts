import "server-only";
import { eq } from "drizzle-orm";
import type { DbWriter } from "../../db/client";
import { lanes, routeLegs } from "../../db/schema";
import type { Route } from "./types";

export function saveRoute(db: DbWriter, laneId: number, route: Route | null) {
  if (!route) {
    db.update(lanes).set({ routeStatus: "unreachable" }).where(eq(lanes.id, laneId)).run();
    return;
  }
  const legRows = route.legs.map((leg, index) => ({
    laneId,
    position: index + 1,
    origin: leg.origin,
    destination: leg.destination,
  }));
  db.insert(routeLegs).values(legRows).run();
  db.update(lanes).set({ totalDays: route.totalDays }).where(eq(lanes.id, laneId)).run();
}
