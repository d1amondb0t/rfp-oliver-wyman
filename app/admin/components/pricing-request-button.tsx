"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function PricingRequestButton({ rfpId, label = "Send pricing request" }: { rfpId: number; label?: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [refreshing, startRefresh] = useTransition();

  async function sendRequest() {
    setSending(true);
    setError(null);
    const response = await fetch(`/api/rfps/${rfpId}/pricing`, { method: "POST" });
    setSending(false);
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setError(body.error ?? `Request failed with status ${response.status}`);
      return;
    }
    startRefresh(() => router.refresh());
  }

  const busy = sending || refreshing;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={sendRequest}
        disabled={busy}
        className="rounded-md bg-sky-700 px-4 py-2 text-sm font-medium text-white hover:bg-sky-800 disabled:cursor-wait disabled:opacity-60"
      >
        {busy ? "Waiting for the Pricing team…" : label}
      </button>
      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
