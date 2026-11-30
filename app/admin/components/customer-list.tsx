import type { CustomerWithRfps } from "@/server/customers/types";
import { EmptyState } from "./empty-state";
import { RfpTable } from "./rfp-table";

export function CustomerList({ customers }: { customers: CustomerWithRfps[] }) {
  if (customers.length === 0) {
    return <EmptyState title="No customers yet">Customers appear here once they are created.</EmptyState>;
  }
  return (
    <ul className="space-y-6">
      {customers.map((customer) => (
        <li key={customer.id}>
          <CustomerCard customer={customer} />
        </li>
      ))}
    </ul>
  );
}

function CustomerCard({ customer }: { customer: CustomerWithRfps }) {
  return (
    <section className="rounded-lg border border-zinc-200 bg-white">
      <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 px-5 py-3">
        <div>
          <h2 className="text-base font-semibold text-zinc-900">{customer.name}</h2>
          <p className="text-sm text-zinc-500">{customer.email}</p>
        </div>
        <p className="text-sm text-zinc-500">
          {customer.rfps.length} {customer.rfps.length === 1 ? "RFP" : "RFPs"}
        </p>
      </header>
      <div className="overflow-x-auto px-2 py-2">
        <RfpTable rfps={customer.rfps} basePath="/admin/rfps" />
      </div>
    </section>
  );
}
