import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { getDb, type Db } from "../db/client";
import {
  customers,
  flights,
  lanePrices,
  lanes,
  legPrices,
  messages,
  quotes,
  rfpStatuses,
  rfps,
  routeLegs,
} from "../db/schema";
import { attachLanes, attachLegsAndPrices } from "./rfp-query-helper";
import type { RfpDetail, RfpSummary } from "./types";

const laneSummaryColumns = {
  id: lanes.id,
  lineNo: lanes.lineNo,
  origin: lanes.origin,
  destination: lanes.destination,
  tons: lanes.tons,
  maxTransitDays: lanes.maxTransitDays,
};

const statusColumns = { code: rfpStatuses.code, label: rfpStatuses.label };

export function listRfpSummaries(customerId?: number): RfpSummary[] {
  const db = getDb();
  const ofCustomer = customerId === undefined ? undefined : eq(rfps.customerId, customerId);
  const rows = db
    .select({ id: rfps.id, customerId: rfps.customerId, receivedAt: rfps.receivedAt, status: statusColumns })
    .from(rfps)
    .innerJoin(rfpStatuses, eq(rfps.status, rfpStatuses.code))
    .where(ofCustomer)
    .orderBy(desc(rfps.receivedAt), desc(rfps.id))
    .all();
  const laneRows = db
    .select({ rfpId: lanes.rfpId, ...laneSummaryColumns })
    .from(lanes)
    .innerJoin(rfps, eq(lanes.rfpId, rfps.id))
    .where(ofCustomer)
    .orderBy(asc(lanes.lineNo))
    .all();
  return attachLanes(rows, laneRows);
}

export function getRfpDetail(id: number): RfpDetail | null {
  const db = getDb();
  const rfp = selectRfpHeader(db, id);
  if (!rfp) return null;
  return {
    ...rfp,
    lanes: attachLegsAndPrices(
      selectLaneDetails(db, id),
      selectRouteLegs(db, id),
      selectLanePrices(db, id),
      selectLegPrices(db, id),
    ),
    messages: selectMessages(db, id),
    quote: selectQuote(db, id) ?? null,
  };
}

function selectRfpHeader(db: Db, id: number) {
  return db
    .select({
      id: rfps.id,
      receivedAt: rfps.receivedAt,
      rawEmail: rfps.rawEmail,
      sourceFile: rfps.sourceFile,
      status: statusColumns,
      customer: { id: customers.id, name: customers.name, email: customers.email },
    })
    .from(rfps)
    .innerJoin(rfpStatuses, eq(rfps.status, rfpStatuses.code))
    .innerJoin(customers, eq(rfps.customerId, customers.id))
    .where(eq(rfps.id, id))
    .get();
}

function selectLaneDetails(db: Db, rfpId: number) {
  return db
    .select({
      ...laneSummaryColumns,
      requirements: lanes.requirements,
      routeStatus: lanes.routeStatus,
      totalDays: lanes.totalDays,
    })
    .from(lanes)
    .where(eq(lanes.rfpId, rfpId))
    .orderBy(asc(lanes.lineNo))
    .all();
}

function selectRouteLegs(db: Db, rfpId: number) {
  return db
    .select({
      laneId: routeLegs.laneId,
      position: routeLegs.position,
      origin: routeLegs.origin,
      destination: routeLegs.destination,
      transitDays: flights.transitDays,
      services: flights.services,
    })
    .from(routeLegs)
    .innerJoin(lanes, eq(routeLegs.laneId, lanes.id))
    .leftJoin(flights, and(eq(flights.origin, routeLegs.origin), eq(flights.destination, routeLegs.destination)))
    .where(eq(lanes.rfpId, rfpId))
    .orderBy(asc(routeLegs.position))
    .all();
}

function selectLanePrices(db: Db, rfpId: number) {
  return db
    .select({ laneId: lanePrices.laneId, pricePerTon: lanePrices.pricePerTon })
    .from(lanePrices)
    .innerJoin(lanes, eq(lanePrices.laneId, lanes.id))
    .where(eq(lanes.rfpId, rfpId))
    .orderBy(asc(lanePrices.id))
    .all();
}

function selectLegPrices(db: Db, rfpId: number) {
  return db
    .select({ laneId: legPrices.laneId, position: legPrices.position, pricePerTon: legPrices.pricePerTon })
    .from(legPrices)
    .innerJoin(lanes, eq(legPrices.laneId, lanes.id))
    .where(eq(lanes.rfpId, rfpId))
    .orderBy(asc(legPrices.id))
    .all();
}

function selectQuote(db: Db, rfpId: number) {
  return db
    .select({
      id: quotes.id,
      subject: quotes.subject,
      body: quotes.body,
      totalPrice: quotes.totalPrice,
      sentMessageId: quotes.sentMessageId,
      updatedAt: quotes.updatedAt,
    })
    .from(quotes)
    .where(eq(quotes.rfpId, rfpId))
    .get();
}

function selectMessages(db: Db, rfpId: number) {
  return db
    .select({
      id: messages.id,
      direction: messages.direction,
      counterparty: messages.counterparty,
      subject: messages.subject,
      body: messages.body,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .where(eq(messages.rfpId, rfpId))
    .orderBy(asc(messages.id))
    .all();
}
