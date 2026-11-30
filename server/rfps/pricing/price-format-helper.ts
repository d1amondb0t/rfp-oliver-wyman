import "server-only";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function formatPricePerTon(pricePerTon: number) {
  return `${usd.format(pricePerTon)} per ton`;
}

export function formatAirportSequence(airports: string[]) {
  return airports.join(" > ");
}
