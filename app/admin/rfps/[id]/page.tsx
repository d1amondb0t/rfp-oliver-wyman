import { io } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdminPage } from "@/server/auth/current-user";
import { getRfpDetail } from "@/server/rfps/rfp-queries";
import { LoadingText } from "../../components/loading-text";
import { RequestPanel } from "../../components/request-panel";
import { ResponsePanel } from "../../components/response-panel";
import { RoutePanel } from "../../components/route-panel";

export default function RfpPage({ params }: PageProps<"/admin/rfps/[id]">) {
  return (
    <>
      <Link href="/admin" className="text-sm text-sky-700 hover:underline">
        ← All customers and RFPs
      </Link>
      <Suspense fallback={<LoadingText>Loading RFP…</LoadingText>}>
        <RfpSections params={params} />
      </Suspense>
    </>
  );
}

async function RfpSections({ params }: Pick<PageProps<"/admin/rfps/[id]">, "params">) {
  await requireAdminPage();
  const { id } = await params;
  const rfpId = Number(id);
  if (!Number.isSafeInteger(rfpId)) notFound();
  await io();
  const rfp = getRfpDetail(rfpId);
  if (!rfp) notFound();
  return (
    <>
      <h1 className="mt-2 mb-6 text-2xl font-semibold">RFP #{rfp.id}</h1>
      <div className="space-y-6">
        <RequestPanel rfp={rfp} />
        <ResponsePanel rfp={rfp} />
        <RoutePanel lanes={rfp.lanes} />
      </div>
    </>
  );
}
