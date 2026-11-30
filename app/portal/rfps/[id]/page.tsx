import { io } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireCustomerPage } from "@/server/auth/current-user";
import { getCustomerRfpDetail } from "@/server/rfps/rfp-queries";
import { LoadingText } from "../../../admin/components/loading-text";
import { RequestPanel } from "../../../admin/components/request-panel";
import { RoutePanel } from "../../../admin/components/route-panel";
import { TeamResponsePanel } from "../../components/team-response-panel";

export default function CustomerRfpPage({ params }: PageProps<"/portal/rfps/[id]">) {
  return (
    <>
      <Link href="/portal" className="text-sm text-sky-700 hover:underline">
        ← My RFPs
      </Link>
      <Suspense fallback={<LoadingText>Loading RFP…</LoadingText>}>
        <RfpSections params={params} />
      </Suspense>
    </>
  );
}

async function RfpSections({ params }: Pick<PageProps<"/portal/rfps/[id]">, "params">) {
  const user = await requireCustomerPage();
  const { id } = await params;
  const rfpId = Number(id);
  if (!Number.isSafeInteger(rfpId)) notFound();
  await io();
  const rfp = getCustomerRfpDetail(user.customerId, rfpId);
  if (!rfp) notFound();
  return (
    <>
      <h1 className="mt-2 mb-6 text-2xl font-semibold">RFP #{rfp.id}</h1>
      <div className="space-y-6">
        <RequestPanel rfp={rfp} />
        <RoutePanel lanes={rfp.lanes} />
        <TeamResponsePanel rfp={rfp} />
      </div>
    </>
  );
}
