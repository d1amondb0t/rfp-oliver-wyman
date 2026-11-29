import Link from "next/link";

export default function RfpNotFound() {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-6 py-10 text-center">
      <h1 className="text-lg font-semibold">RFP not found</h1>
      <p className="mt-1 text-sm text-zinc-500">There is no RFP with this id.</p>
      <Link href="/admin" className="mt-4 inline-block text-sm text-sky-700 hover:underline">
        ← All customers and RFPs
      </Link>
    </div>
  );
}
