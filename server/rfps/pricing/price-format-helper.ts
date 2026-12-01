import "server-only";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function formatUsd(amount: number) {
  return usd.format(amount);
}

export function formatPricePerTon(pricePerTon: number) {
  return `${formatUsd(pricePerTon)} per ton`;
}

export function formatAirportSequence(airports: string[]) {
  return airports.join(" > ");
}

export function routeAirports(legs: { origin: string; destination: string }[]) {
  return [legs[0].origin, ...legs.map((leg) => leg.destination)];
}
