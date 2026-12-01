import "server-only";
import { requireAdminPage, requireCustomerPage } from "../auth/current-user";
import { toCustomerView } from "./customer-view-helper";
import { getRfpDetail, listRfpSummaries } from "./rfp-queries";
import type { RfpDetail, RfpSummary } from "./types";

export async function getRfpForAdmin(id: number): Promise<RfpDetail | null> {
  await requireAdminPage();
  return getRfpDetail(id);
}

export async function listMyRfps(): Promise<RfpSummary[]> {
  const user = await requireCustomerPage();
  return listRfpSummaries(user.customerId);
}

export async function getMyRfp(id: number): Promise<RfpDetail | null> {
  const user = await requireCustomerPage();
  const rfp = getRfpDetail(id);
  return rfp?.customer.id === user.customerId ? toCustomerView(rfp) : null;
}
