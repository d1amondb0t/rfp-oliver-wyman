import "server-only";
import { requireCustomerPage } from "../auth/current-user";
import { listAirports } from "./airport-queries";
import type { Airport } from "./types";

export async function listAirportsForCustomer(): Promise<Airport[]> {
  await requireCustomerPage();
  return listAirports();
}
