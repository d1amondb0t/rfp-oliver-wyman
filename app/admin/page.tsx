import { Suspense } from "react";
import { listCustomersForAdmin } from "@/server/customers/customer-access";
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
  return <CustomerList customers={await listCustomersForAdmin()} />;
}
