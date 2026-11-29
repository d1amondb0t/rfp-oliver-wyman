import type { ServiceCode } from "@/server/db/types";
import { serviceLabel } from "./format-helper";

export function ServiceList({ services }: { services: ServiceCode[] }) {
  if (services.length === 0) return <span className="text-zinc-500">None</span>;
  return (
    <ul className="flex flex-wrap gap-1">
      {services.map((code) => (
        <li
          key={code}
          title={serviceLabel(code)}
          className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-700"
        >
          {code}
        </li>
      ))}
    </ul>
  );
}
