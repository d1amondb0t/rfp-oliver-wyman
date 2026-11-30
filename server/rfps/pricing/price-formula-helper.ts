import "server-only";
import type { ServiceCode } from "../../db/types";
import type { LaneDetail } from "../types";

const BASE_RATE_PER_TON = 1800;
const RATE_PER_TRANSIT_DAY = 60;
const RATE_PER_CONNECTION = 250;
const NOISE = 0.05;
const ROUND_TO = 5;

const SERVICE_SURCHARGE_PER_TON: Record<ServiceCode, number> = {
  TEMP: 400,
  DG: 350,
  HV: 500,
  OVS: 300,
  FRAG: 150,
};

export function mockPricePerTon(lane: LaneDetail): number {
  const connections = lane.legs.length - 1;
  const surcharges = fulfilledServices(lane).reduce((sum, code) => sum + SERVICE_SURCHARGE_PER_TON[code], 0);
  const price =
    BASE_RATE_PER_TON + RATE_PER_TRANSIT_DAY * (lane.totalDays ?? 0) + RATE_PER_CONNECTION * connections + surcharges;
  return roundTo(price * randomNoise(), ROUND_TO);
}

export function fulfilledServices(lane: LaneDetail): ServiceCode[] {
  return (lane.requirements ?? []).filter((requirement) => requirement.fulfilled).map(({ service }) => service);
}

export function unfulfilledServices(lane: LaneDetail): ServiceCode[] {
  return (lane.requirements ?? []).filter((requirement) => !requirement.fulfilled).map(({ service }) => service);
}

function randomNoise() {
  return 1 + (Math.random() * 2 - 1) * NOISE;
}

function roundTo(value: number, step: number) {
  return Math.round(value / step) * step;
}
