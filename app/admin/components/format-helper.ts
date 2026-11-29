import type { ServiceCode } from "@/server/db/types";

const timestampFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

const serviceLabels: Record<ServiceCode, string> = {
  TEMP: "Temperature controlled",
  DG: "Dangerous goods",
  HV: "High-value security",
  FRAG: "Fragile handling",
  OVS: "Oversized cargo",
};

export function formatTimestamp(sqliteTimestamp: string) {
  return `${timestampFormat.format(new Date(`${sqliteTimestamp.replace(" ", "T")}Z`))} UTC`;
}

export function formatTons(tons: number) {
  return `${tons.toLocaleString("en-GB", { maximumFractionDigits: 1 })} t`;
}

export function formatDays(days: number) {
  return days === 1 ? "1 day" : `${days} days`;
}

export function serviceLabel(code: ServiceCode) {
  return serviceLabels[code];
}
