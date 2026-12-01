import { sql } from "drizzle-orm";
import {
  check,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  unique,
} from "drizzle-orm/sqlite-core";
import type {
  LaneRequirement,
  LlmCallType,
  MessageCounterparty,
  MessageDirection,
  RfpStatusCode,
  RouteStatus,
  ServiceCode,
  UserRole,
} from "./types";

const createdAt = () =>
  text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`);

export const customers = sqliteTable("customers", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  createdAt: createdAt(),
});

export const users = sqliteTable(
  "users",
  {
    id: integer("id").primaryKey(),
    email: text("email").notNull().unique(),
    name: text("name").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: text("role").$type<UserRole>().notNull(),
    customerId: integer("customer_id")
      .unique()
      .references(() => customers.id),
    createdAt: createdAt(),
  },
  (t) => [
    check("users_role", sql`${t.role} IN ('admin', 'customer')`),
    check("users_customer_link", sql`(${t.role} = 'customer') = (${t.customerId} IS NOT NULL)`),
  ],
);

export const rfpStatuses = sqliteTable("rfp_statuses", {
  code: text("code").primaryKey(),
  label: text("label").notNull(),
  sortOrder: integer("sort_order").notNull(),
});

export const rfps = sqliteTable("rfps", {
  id: integer("id").primaryKey(),
  customerId: integer("customer_id")
    .notNull()
    .references(() => customers.id),
  status: text("status")
    .$type<RfpStatusCode>()
    .notNull()
    .default("received")
    .references(() => rfpStatuses.code),
  rawEmail: text("raw_email"),
  sourceFile: text("source_file"),
  receivedAt: text("received_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const airports = sqliteTable(
  "airports",
  {
    code: text("code").primaryKey(),
    name: text("name"),
  },
  (t) => [check("airports_code_iata", sql`length(${t.code}) = 3`)],
);

export const lanes = sqliteTable(
  "lanes",
  {
    id: integer("id").primaryKey(),
    rfpId: integer("rfp_id")
      .notNull()
      .references(() => rfps.id),
    lineNo: integer("line_no").notNull(),
    origin: text("origin")
      .notNull()
      .references(() => airports.code),
    destination: text("destination")
      .notNull()
      .references(() => airports.code),
    tons: real("tons").notNull(),
    maxTransitDays: integer("max_transit_days").notNull(),
    requestText: text("request_text"),
    requirements: text("requirements", { mode: "json" }).$type<
      LaneRequirement[]
    >(),
    routeStatus: text("route_status").$type<RouteStatus>(),
    totalDays: integer("total_days"),
  },
  (t) => [
    unique("lanes_rfp_line").on(t.rfpId, t.lineNo),
    check("lanes_tons_positive", sql`${t.tons} > 0`),
    check("lanes_max_days_positive", sql`${t.maxTransitDays} > 0`),
    check("lanes_distinct_airports", sql`${t.origin} <> ${t.destination}`),
  ],
);

export const flights = sqliteTable(
  "flights",
  {
    id: integer("id").primaryKey(),
    origin: text("origin")
      .notNull()
      .references(() => airports.code),
    destination: text("destination")
      .notNull()
      .references(() => airports.code),
    transitDays: integer("transit_days").notNull(),
    services: text("services", { mode: "json" }).notNull().$type<ServiceCode[]>(),
  },
  (t) => [unique("flights_origin_destination").on(t.origin, t.destination)],
);

export const routeLegs = sqliteTable(
  "route_legs",
  {
    laneId: integer("lane_id")
      .notNull()
      .references(() => lanes.id),
    position: integer("position").notNull(),
    origin: text("origin").notNull(),
    destination: text("destination").notNull(),
  },
  (t) => [primaryKey({ columns: [t.laneId, t.position] })],
);

export const messages = sqliteTable("messages", {
  id: integer("id").primaryKey(),
  rfpId: integer("rfp_id")
    .notNull()
    .references(() => rfps.id),
  direction: text("direction").$type<MessageDirection>().notNull(),
  counterparty: text("counterparty").$type<MessageCounterparty>().notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  createdAt: createdAt(),
});

export const lanePrices = sqliteTable(
  "lane_prices",
  {
    id: integer("id").primaryKey(),
    laneId: integer("lane_id")
      .notNull()
      .references(() => lanes.id),
    messageId: integer("message_id")
      .notNull()
      .references(() => messages.id),
    pricePerTon: real("price_per_ton").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    unique("lane_prices_lane_message").on(t.laneId, t.messageId),
    check("lane_prices_positive", sql`${t.pricePerTon} > 0`),
  ],
);

export const legPrices = sqliteTable(
  "leg_prices",
  {
    id: integer("id").primaryKey(),
    laneId: integer("lane_id")
      .notNull()
      .references(() => lanes.id),
    position: integer("position").notNull(),
    messageId: integer("message_id")
      .notNull()
      .references(() => messages.id),
    pricePerTon: real("price_per_ton").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    unique("leg_prices_lane_position_message").on(t.laneId, t.position, t.messageId),
    check("leg_prices_positive", sql`${t.pricePerTon} > 0`),
  ],
);

export const quotes = sqliteTable(
  "quotes",
  {
    id: integer("id").primaryKey(),
    rfpId: integer("rfp_id")
      .notNull()
      .unique()
      .references(() => rfps.id),
    subject: text("subject").notNull(),
    body: text("body").notNull(),
    totalPrice: real("total_price").notNull(),
    sentMessageId: integer("sent_message_id").references(() => messages.id),
    createdAt: createdAt(),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (t) => [check("quotes_total_positive", sql`${t.totalPrice} > 0`)],
);

export const llmCalls = sqliteTable(
  "llm_calls",
  {
    id: integer("id").primaryKey(),
    rfpId: integer("rfp_id")
      .notNull()
      .references(() => rfps.id),
    callType: text("call_type").$type<LlmCallType>().notNull(),
    systemPrompt: text("system_prompt").notNull(),
    userPrompt: text("user_prompt").notNull(),
    output: text("output"),
    error: text("error"),
    createdAt: createdAt(),
  },
  (t) => [check("llm_calls_call_type", sql`${t.callType} IN ('service_extraction', 'pricing_reply')`)],
);
