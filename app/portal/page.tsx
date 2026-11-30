import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { requireCustomerPage } from "@/server/auth/current-user";
import { listRfpSummaries } from "@/server/rfps/rfp-queries";
import { EmptyState } from "../admin/components/empty-state";
import { LoadingText } from "../admin/components/loading-text";
import { RfpTable } from "../admin/components/rfp-table";

export default function PortalPage() {
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">My RFPs</h1>
          <p className="mt-1 text-sm text-zinc-500">Every RFP you have sent us. Newest first.</p>
        </div>
        <Link
          href="/portal/rfps/new"
          className="rounded-md bg-sky-700 px-4 py-2 text-sm font-medium text-white hover:bg-sky-800"
        >
          New RFP
        </Link>
      </div>
      <Suspense fallback={<LoadingText>Loading your RFPs…</LoadingText>}>
        <MyRfps />
      </Suspense>
    </>
  );
}

async function MyRfps() {
  const user = await requireCustomerPage();
  await io();
  const rfps = listRfpSummaries(user.customerId);
  if (rfps.length === 0) {
    return <EmptyState title="No RFPs yet">Submit your first RFP to get routes and prices for your lanes.</EmptyState>;
  }
  return (
    <section className="overflow-x-auto rounded-lg border border-zinc-200 bg-white px-2 py-2">
      <RfpTable rfps={rfps} basePath="/portal/rfps" />
    </section>
  );
}
