import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getRfpForAdmin } from "@/server/rfps/rfp-access";
import { LoadingText } from "../../components/loading-text";
import { QuotePanel } from "../../components/quote-panel";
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
  const { id } = await params;
  const rfpId = Number(id);
  if (!Number.isSafeInteger(rfpId)) notFound();
  const rfp = await getRfpForAdmin(rfpId);
  if (!rfp) notFound();
  return (
    <>
      <h1 className="mt-2 mb-6 text-2xl font-semibold">RFP #{rfp.id}</h1>
      <div className="space-y-6">
        <RequestPanel rfp={rfp} />
        <ResponsePanel rfp={rfp} />
        <QuotePanel rfp={rfp} />
        <RoutePanel lanes={rfp.lanes} />
      </div>
    </>
  );
}
