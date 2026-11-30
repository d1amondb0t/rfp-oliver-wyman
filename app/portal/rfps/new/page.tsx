import Link from "next/link";
import { Suspense } from "react";
import { listAirportsForCustomer } from "@/server/airports/airport-access";
import { LoadingText } from "../../../admin/components/loading-text";
import { NewRfpForm } from "../../components/new-rfp-form";

export default function NewRfpPage() {
  return (
    <>
      <Link href="/portal" className="text-sm text-sky-700 hover:underline">
        ← My RFPs
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">New RFP</h1>
      <p className="mt-1 mb-6 text-sm text-zinc-500">
        Tell us the lane and paste your requirements. We route it over our network straight away and the RFP
        Response Team follows up with prices.
      </p>
      <Suspense fallback={<LoadingText>Loading airports…</LoadingText>}>
        <Form />
      </Suspense>
    </>
  );
}

async function Form() {
  return <NewRfpForm airports={await listAirportsForCustomer()} />;
}
