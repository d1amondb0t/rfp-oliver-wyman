import type { ReactNode } from "react";

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-zinc-300 bg-zinc-50 px-4 py-6 text-center">
      <p className="text-sm font-medium text-zinc-700">{title}</p>
      {children && <p className="mt-1 text-sm text-zinc-500">{children}</p>}
    </div>
  );
}
