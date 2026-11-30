import { io } from "next/cache";
import { Suspense } from "react";
import { requireAdminPage } from "@/server/auth/current-user";
import { listCustomersWithRfps } from "@/server/customers/customer-queries";
import { CustomerList } from "./components/customer-list";
import { LoadingText } from "./components/loading-text";

export default function AdminPage() {
  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Customers and RFPs</h1>
        <p className="mt-1 text-sm text-zinc-500">Every RFP received, grouped by customer. Newest first.</p>
      </div>
      <Suspense fallback={<LoadingText>Loading customers…</LoadingText>}>
        <Customers />
      </Suspense>
    </>
  );
}

async function Customers() {
  await requireAdminPage();
  await io();
  return <CustomerList customers={listCustomersWithRfps()} />;
}
