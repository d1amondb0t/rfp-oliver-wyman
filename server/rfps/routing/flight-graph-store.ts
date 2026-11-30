import "server-only";
import { getDb } from "../../db/client";
import { flights } from "../../db/schema";
import { FlightGraph } from "./flight-graph";

const globalForGraph = globalThis as unknown as { flightGraph?: FlightGraph };

export function loadFlightGraph() {
  const graph = new FlightGraph();
  const rows = getDb()
    .select({
      origin: flights.origin,
      destination: flights.destination,
      transitDays: flights.transitDays,
      services: flights.services,
    })
    .from(flights)
    .all();
  for (const flight of rows) {
    graph.addFlight(flight);
  }
  globalForGraph.flightGraph = graph;
}

export function getFlightGraph(): FlightGraph {
  if (!globalForGraph.flightGraph) {
    throw new Error("Flight graph is not loaded. loadFlightGraph() runs at server startup in instrumentation.ts");
  }
  return globalForGraph.flightGraph;
}
