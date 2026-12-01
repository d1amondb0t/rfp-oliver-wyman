import "server-only";
import { eq } from "drizzle-orm";
import type { DbWriter } from "../../db/client";
import { lanes, routeLegs } from "../../db/schema";
import type { RouteStatus } from "../../db/types";
import type { Route } from "./types";

export function saveRoute(db: DbWriter, laneId: number, route: Route | null, routeStatus: RouteStatus) {
  db.update(lanes).set({ routeStatus }).where(eq(lanes.id, laneId)).run();
  if (!route) return;
  const legRows = route.legs.map((leg, index) => ({
    laneId,
    position: index + 1,
    origin: leg.origin,
    destination: leg.destination,
  }));
  db.insert(routeLegs).values(legRows).run();
  db.update(lanes).set({ totalDays: route.totalDays }).where(eq(lanes.id, laneId)).run();
}
