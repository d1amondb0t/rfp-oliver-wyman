import "server-only";
import { requireAdminPage } from "../auth/current-user";
import { listCustomersWithRfps } from "./customer-queries";
import type { CustomerWithRfps } from "./types";

export async function listCustomersForAdmin(): Promise<CustomerWithRfps[]> {
  await requireAdminPage();
  return listCustomersWithRfps();
}
