export type ServiceCode = "TEMP" | "DG" | "HV" | "FRAG" | "OVS";

export type RouteStatus = "full" | "late" | "missing_services" | "unreachable";

export type LaneRequirement = {
  service: ServiceCode;
  evidence: string;
  fulfilled: boolean;
};
