import "server-only";
import type { ServiceCode } from "../../db/types";
import type { Flight, Route } from "./types";

export class FlightGraph {
  private flightsByOrigin = new Map<string, Flight[]>();

  addFlight(flight: Flight) {
    const flights = this.flightsByOrigin.get(flight.origin) ?? [];
    flights.push(flight);
    this.flightsByOrigin.set(flight.origin, flights);
  }

  flightsFrom(airport: string): Flight[] {
    return this.flightsByOrigin.get(airport) ?? [];
  }

  findRouteForLane(origin: string, destination: string, requiredServices: ServiceCode[]): Route | null {
    return (
      this.findFastestRoute(origin, destination, requiredServices) ?? this.findFastestRoute(origin, destination, [])
    );
  }

  findFastestRoute(origin: string, destination: string, requiredServices: ServiceCode[]): Route | null {
    const fastestDays = new Map<string, number>([[origin, 0]]);
    const arrivedBy = new Map<string, Flight>();
    const visited = new Set<string>();
    while (true) {
      const airport = this.closestUnvisited(fastestDays, visited);
      if (!airport) return null;
      if (airport === destination) return this.buildRoute(arrivedBy, destination);
      visited.add(airport);
      for (const flight of this.flightsFrom(airport)) {
        if (!this.offersAll(flight, requiredServices)) continue;
        const days = fastestDays.get(airport)! + flight.transitDays;
        if (days < (fastestDays.get(flight.destination) ?? Infinity)) {
          fastestDays.set(flight.destination, days);
          arrivedBy.set(flight.destination, flight);
        }
      }
    }
  }

  private offersAll(flight: Flight, requiredServices: ServiceCode[]): boolean {
    return requiredServices.every((code) => flight.services.includes(code));
  }

  private closestUnvisited(fastestDays: Map<string, number>, visited: Set<string>): string | undefined {
    let closest: string | undefined;
    let closestDays = Infinity;
    for (const [airport, days] of fastestDays) {
      if (!visited.has(airport) && days < closestDays) {
        closest = airport;
        closestDays = days;
      }
    }
    return closest;
  }

  private buildRoute(arrivedBy: Map<string, Flight>, destination: string): Route {
    const legs: Flight[] = [];
    let flight = arrivedBy.get(destination);
    while (flight) {
      legs.unshift(flight);
      flight = arrivedBy.get(flight.origin);
    }
    const totalDays = legs.reduce((sum, leg) => sum + leg.transitDays, 0);
    return { legs, totalDays };
  }
}
