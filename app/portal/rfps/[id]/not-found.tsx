import Link from "next/link";

export default function CustomerRfpNotFound() {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-6 py-10 text-center">
      <h1 className="text-lg font-semibold">RFP not found</h1>
      <p className="mt-1 text-sm text-zinc-500">This RFP doesn&apos;t exist or belongs to another account.</p>
      <Link href="/portal" className="mt-4 inline-block text-sm text-sky-700 hover:underline">
        ← My RFPs
      </Link>
    </div>
  );
}
