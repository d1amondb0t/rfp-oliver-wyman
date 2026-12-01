import "server-only";
import type { ServiceCode } from "../../db/types";
import type { LaneDetail, RouteLeg } from "../types";
import type { LanePrice, LegPrice, PriceBreakdown } from "./types";

const BASE_RATE_PER_LEG = 900;
const RATE_PER_TRANSIT_DAY = 60;
const NOISE = 0.05;
const ROUND_TO = 5;

const SERVICE_SURCHARGE_PER_TON: Record<ServiceCode, number> = {
  TEMP: 400,
  DG: 350,
  HV: 500,
  OVS: 300,
  FRAG: 150,
};

export function mockPriceBreakdown(lanes: LaneDetail[]): PriceBreakdown {
  const lanePrices = lanes.map(mockLanePrice);
  return { lanes: lanePrices, total: sum(lanePrices.map((lane) => lane.total)) };
}

export function fulfilledServices(lane: LaneDetail): ServiceCode[] {
  return (lane.requirements ?? []).filter((requirement) => requirement.fulfilled).map(({ service }) => service);
}

export function unfulfilledServices(lane: LaneDetail): ServiceCode[] {
  return (lane.requirements ?? []).filter((requirement) => !requirement.fulfilled).map(({ service }) => service);
}

function mockLanePrice(lane: LaneDetail): LanePrice {
  const surcharge = sum(fulfilledServices(lane).map((code) => SERVICE_SURCHARGE_PER_TON[code]));
  const legs = lane.legs.map((leg) => mockLegPrice(leg, surcharge));
  const pricePerTon = sum(legs.map((leg) => leg.pricePerTon));
  return {
    laneId: lane.id,
    lineNo: lane.lineNo,
    origin: lane.origin,
    destination: lane.destination,
    tons: lane.tons,
    legs,
    pricePerTon,
    total: Math.round(pricePerTon * lane.tons),
  };
}

function mockLegPrice(leg: RouteLeg, surcharge: number): LegPrice {
  const price = BASE_RATE_PER_LEG + RATE_PER_TRANSIT_DAY * (leg.transitDays ?? 0) + surcharge;
  return {
    position: leg.position,
    origin: leg.origin,
    destination: leg.destination,
    pricePerTon: roundTo(price * randomNoise(), ROUND_TO),
  };
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function randomNoise() {
  return 1 + (Math.random() * 2 - 1) * NOISE;
}

function roundTo(value: number, step: number) {
  return Math.round(value / step) * step;
}
