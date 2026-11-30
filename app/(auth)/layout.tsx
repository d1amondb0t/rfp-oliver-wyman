import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center bg-zinc-50 px-4 py-12 text-zinc-900">
      <p className="mb-6 text-sm font-semibold tracking-tight text-zinc-700">Air Freight RFP Portal</p>
      <div className="w-full max-w-md rounded-lg border border-zinc-200 bg-white px-6 py-8 shadow-sm">{children}</div>
    </div>
  );
}
