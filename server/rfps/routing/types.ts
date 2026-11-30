import type { ServiceCode } from "../../db/types";

export type Flight = {
  origin: string;
  destination: string;
  transitDays: number;
  services: ServiceCode[];
};

export type Route = {
  legs: Flight[];
  totalDays: number;
};
