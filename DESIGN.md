# Air Freight RFP Automation: Design Notes

Decisions from the requirements and design session. Read this before writing code.
Status: routing and data model are agreed. Pricing, proposals, meetings and the agent log are proposed but not finalized.

---

## 1. What we're building

An **internal tool** for an air carrier's (e.g. DHL) **RFP Response Team**. Shippers never log in.

1. A shipper sends an **RFP** (Request for Proposal): a table of lanes plus email text with special requirements.
2. The app extracts requirements, routes each lane over the carrier's flight network, and flags problems.
3. The app emails the **Pricing team** (mocked) and parses their free-text reply into a price per ton for each lane.
4. The app drafts a **quote email** for each lane: the route (airport sequence), which special requirements are met or not, and the price per ton.
5. A human approves it and the quote is "sent" (mock outbox).
6. Customer reply (simulated with buttons). On **accept**: create a kickoff meeting and log the proposal in the SQL DB.
7. An **Agent orchestration panel** shows every step the system takes. Human checkpoints are clearly marked.

### Glossary
| Term | Meaning |
|---|---|
| Shipper / customer | Company sending the RFP |
| RFP | One incoming request containing many lanes |
| Lane | One RFP line: origin → destination, tons, max transit days, requested services. **Not an edge.** |
| Flight | One hop the carrier operates (a row of the "Transit Table" sheet). **These are the graph edges.** |
| Route | Our answer for a lane: an ordered list of flights |
| Leg | One flight at position N within a route |
| Transit Table | The brief's name for the carrier's flight list (the network), **not** shipment history |

---

## 2. Mock data facts (`Air_Freight_RFP_Mock_Data.xlsx`)

**Sheet "Shipper RFP"** (100 rows): Origin, Destination, Tons, Max transit days, Shipper email/special requirements (free text per lane).
- 100 unique lanes; tons range 2.1–79.9 (~4,008 total); max days range 3–25.
- Services requested: 20 lanes none, 61 one, 19 two.
- Counts: Oversized 22, Dangerous goods 21, High-value 21, Fragile 21, None 20, Temperature controlled 14.
- The emails only ever ask for these 5 services. Nothing about urgency or weather; urgency is only the max-days column.
- Phrasing is templated (about 3 wordings per service). Keyword rules parse all 100.

**Sheet "Transit Table"** (100 rows): Origin, Destination, Transit time (days), Available special requirements (`;`-separated).
- 20 airports, 100 **directed** flights, each (origin, destination) unique. Only 54 have a reverse flight.
- Directions are asymmetric in both days and services. Single-flight times are 2–14 days (unrealistic mock values; accept as given).
- **ANC and FAI connect only to each other.** Every lane touching them (except ANC↔FAI) is unreachable.
- Only 34 of 100 RFP lanes have a direct flight.

**Feasibility of the 100 lanes** (prototype analysis):
| Outcome | Lanes |
|---|---|
| Fully feasible (all services + on time) | 51 (18 direct, 33 with 1–3 connections) |
| All services possible, but over deadline | 41 |
| On time, but some services not offered on any path | 3 |
| Unreachable (ANC/FAI) | 5 |

So 49 lanes need a human decision or an explicit "can't do".

---

## 3. Key assumptions (state these in the interview)

1. **Requirements are per lane; capabilities are per flight.** A requirement is met only if **every leg** of the route offers it. 62 of the 80 lanes requesting services say "every leg", "including connections", "throughout", "whole trip", etc. Physically, cold chain and DG can't break on one leg.
2. Requirements are never different per hop.
3. Route time = sum of leg transit days (no layover time).
4. "Cheapest route" = fewest days. Flights carry no cost data.
5. Prices come only from the (mock) Pricing team. We never calculate the final price ourselves.
6. Email is simulated (outbox/inbox tables). The customer reply is simulated with Accept/Reject buttons. The kickoff meeting is a DB record, optionally with a generated `.ics` file.
7. A shipper may request an airport the carrier doesn't serve. Don't reject the lane: insert the airport and let routing report `unreachable`.

---

## 4. Stack

- **Next.js** (App Router): dashboard plus API route handlers in one app.
- **SQLite** via Drizzle or Prisma (meets "SQL DB"; swapping to MySQL/Postgres later only changes the connection).
- **LLM: Groq free tier**, model `openai/gpt-oss-20b` (`llama-3.1-8b-instant` was deprecated on 2026-08-16). OpenAI-compatible API. Free-tier limits are roughly 30 RPM / 1,000 RPD / 8K tokens per minute, so **batch ~20 lanes per call**.
  - Put it behind an `LLMProvider` interface with a **rule-based fallback** (keyword parser) used when there's no key, a rate limit, or a malformed response.
  - Temperature 0, strict JSON output, labels limited to the fixed service list.
- **Deployment:** local Docker container; SQLite file on a Docker volume. Share via Tailscale Funnel. Add basic auth (middleware) because Funnel is public. The Groq key stays server-side only.

### Where the LLM is used (and only there)
- Extract services per lane from shipper email text (return the evidence sentence too)
- Write the mock Pricing-team reply (prose around formula-generated numbers)
- Parse the Pricing-team reply into price per lane
- Draft the quote email
- Classify the customer reply (accept / reject / counter)

Everything else is deterministic code: routing, feasibility, DB writes, workflow state.

**Framing:** a deterministic orchestrator calls tools, a few of which use an LLM. The orchestration panel is a live view of that step log.

---

## 5. API

- `POST /api/rfps`: intake (multipart xlsx or JSON). Saves the RFP + lanes with status `received`. Returns **`202 Accepted` with `{ rfpId, status }`**, not a quote. The quote goes out later, after human review.
- `GET /api/rfps/:id`: status + details.
- The dashboard upload calls the same endpoint (single intake path).
- An endpoint to re-import the transit table, which bumps the graph version.

---

## 6. Routing

- **Graph:** airports = nodes, flights = directed edges with `transit_days` and a `services` set.
- **Storage:** `flights` table in SQLite. Load it into an in-memory adjacency list (`Map<airport, Flight[]>`). Rebuild when flights change (version counter). In Next.js dev, cache it on `globalThis` (hot reload wipes module variables).
- **Algorithm (write it ourselves, no library):** Dijkstra on days, considering only edges where `lane.requirements ⊆ flight.services`.
- **Per lane:**
  1. Compliant fastest path ≤ max days → `route_status = 'full'`, write `route_legs`.
  2. Otherwise compute the options for a human:
     - **Fastest** (ignore services) → list the services not met on every leg
     - **Compliant but late** → show days over the deadline
     - **Decline lane**
  3. No path at all → `unreachable`.
- `route_status`: `full | late | missing_services | unreachable`.
- A requirement's `fulfilled` = every leg's flight offers it.
- Only the **chosen** route is persisted (one route per lane). If we later want to keep the alternatives, add a `route_options` table between `lanes` and `route_legs`.
- **As built:** no human trade-off step yet. Routing takes the compliant fastest path; if there is none, it falls back to the fastest path ignoring services (`missing_services`). A compliant path over the deadline is kept as `late`. The quote lists unmet services and the price leaves out their surcharges.

---

## 7. Workflow and human checkpoints

RFP status: `received → parsed → routed → awaiting_pricing → priced → quote_sent → accepted | rejected`

```
rfps (received)
  → extract services from each lane's request_text → lanes.requirements   [LLM]
  → HUMAN: review uncertain extractions
  → graph search per lane → lanes.route_status, total_days, route_legs    [code]
  → HUMAN: resolve trade-off lanes (fastest / compliant-late / decline)
rfps (routed)
  → HUMAN: approve sending the pricing request
  → generate mock Pricing reply; parse prices                             [LLM]
  → HUMAN: review parsed prices (flag missing lanes / anomalies)
rfps (priced)
  → draft quote email (template: route, services, price per leg, lane totals, grand total)  [code]
  → HUMAN: edit the draft (Save draft), then "Send to customer"
rfps (quote_sent)
  → customer opens the quote in the portal and clicks Accept or Reject (optional comment)
  → Accept → accepted; Reject → rejected (the reply is stored as an inbound customer message)
  → later: create kickoff meeting on accept; hand rejections/counters to a human
```

Status codes live in the `rfp_statuses` table (seeded by `server/db/migrations/0001_seed_rfp_statuses.sql` and `0002_add_needs_review_status.sql`) and in `RfpStatusCode` in `server/db/types.ts`.

What each side sees: the admin sees the Pricing team exchange, the price breakdown and the editable draft. The customer only sees messages with `counterparty = 'customer'` (the sent quote and their own reply); prices and the unsent draft are stripped in `getMyRfp`.

Every step writes an `agent_events` row (actor: system / llm / human; step; status; detail) for the orchestration panel. Steps waiting on a human are shown prominently.

---

## 8. Data model (agreed so far, SQLite)

```sql
CREATE TABLE customers (               -- shippers; no password (they never log in)
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (                   -- optional: internal dashboard login
  id            INTEGER PRIMARY KEY,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE rfp_statuses (
  code        TEXT PRIMARY KEY,        -- 'received','parsed','routed',...
  label       TEXT NOT NULL,
  sort_order  INTEGER NOT NULL
);

CREATE TABLE rfps (
  id           INTEGER PRIMARY KEY,
  customer_id  INTEGER NOT NULL REFERENCES customers(id),
  status       TEXT NOT NULL DEFAULT 'received' REFERENCES rfp_statuses(code),
  raw_email    TEXT,                   -- full email body if it came as one
  source_file  TEXT,                   -- uploaded filename (optional)
  received_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE airports (
  code  TEXT PRIMARY KEY CHECK (length(code) = 3),   -- IATA
  name  TEXT
);

CREATE TABLE lanes (                   -- one RFP line ("request line")
  id                INTEGER PRIMARY KEY,
  rfp_id            INTEGER NOT NULL REFERENCES rfps(id),
  line_no           INTEGER NOT NULL,
  origin            TEXT NOT NULL REFERENCES airports(code),
  destination       TEXT NOT NULL REFERENCES airports(code),
  tons              REAL NOT NULL CHECK (tons > 0),
  max_transit_days  INTEGER NOT NULL CHECK (max_transit_days > 0),
  request_text      TEXT,              -- shipper's words for this lane
  requirements      TEXT,              -- JSON: [{"service":"DG","evidence":"...","fulfilled":true}]
  route_status      TEXT,              -- full | late | missing_services | unreachable
  total_days        INTEGER,
  UNIQUE (rfp_id, line_no),
  CHECK (origin <> destination)
);

CREATE TABLE flights (                 -- the Transit Table = graph edges
  id            INTEGER PRIMARY KEY,
  origin        TEXT NOT NULL REFERENCES airports(code),
  destination   TEXT NOT NULL REFERENCES airports(code),
  transit_days  INTEGER NOT NULL,
  services      TEXT NOT NULL,         -- JSON: ["DG","FRAG"]
  UNIQUE (origin, destination)
);

CREATE TABLE route_legs (              -- chosen route for a lane, one row per hop
  lane_id      INTEGER NOT NULL REFERENCES lanes(id),
  position     INTEGER NOT NULL,       -- 1, 2, 3...
  origin       TEXT NOT NULL,
  destination  TEXT NOT NULL,          -- (origin, destination) identifies the flight
  PRIMARY KEY (lane_id, position)
);
```

Service codes: `TEMP` = Temperature controlled (2-8 C), `DG` = Dangerous goods, `HV` = High-value security, `FRAG` = Fragile handling, `OVS` = Oversized cargo.

Relationships: `customers 1─< rfps 1─< lanes 1─< route_legs >─1 flights`; `airports` anchor both `lanes` and `flights`; `rfp_statuses 1─< rfps`; `users` stands alone.

Design notes:
- Services are JSON columns, not join tables, because routing runs in memory. The trade-off is no SQL filtering by service, which nothing needs.
- No status on legs: a route is a plan, and the 5 unreachable lanes have zero legs. Route status lives on `lanes`.
- `rfp_id` is not repeated on `route_legs`; it's reachable via `lane_id`.

### Still to design (proposed)
| Table | Purpose |
|---|---|
| `messages` | **built.** Every email in/out (pricing team, customer): direction, counterparty, subject, body, timestamp |
| `lane_prices` | **built.** Lane rate per ton (sum of its legs), linked to the pricing message it came from |
| `leg_prices` | **built.** Price per ton for each leg (`lane_id`, `position`) of the route, linked to the pricing message |
| `quotes` | **built.** One quote per RFP: editable subject/body draft, total price, `sent_message_id` once sent. The customer's decision is the RFP status. Versioning for counter-offers is still open |
| `meetings` | kickoff meeting created on acceptance |
| `agent_events` | step log feeding the orchestration panel. **Partly built as `llm_calls`:** one row per Groq request (RFP, call type, prompts, output, error), shown at `/admin/llm-calls`. Non-LLM steps are not logged |
| `lanes.needs_review` / `lanes.decision` (columns) | flag uncertain extractions; store the human's trade-off choice (fastest / compliant_late / decline) |

---

## 9. Mock pricing plan

There's no pricing data; that's intentional. To mock the Pricing team:
1. A formula generates the numbers, e.g. base rate + per-transit-day + per-service surcharge + per-connection, plus random noise.
2. The LLM (or a template) writes a casual email around those numbers.
3. The app parses the email back into `lane_prices`.

We know the true numbers, so the parser can be verified.

As built: each leg gets its own price per ton (base rate per leg + per transit day + surcharge for the requested services, ±5% noise, rounded to $5). Lane rate = sum of its legs; lane total = lane rate × tons; quote total = sum of lane totals. The Pricing team reply must quote every leg price, lane rate, lane total and the grand total exactly (the validator rejects the LLM reply otherwise).

---

## 10. Next steps
1. Finalize the remaining tables (section 8, "still to design").
2. Scaffold Next.js + SQLite + migrations; seed `airports`, `flights`, `rfp_statuses` from the xlsx.
3. Build intake (`POST /api/rfps`) → extraction → routing, with `agent_events` logging.
4. Pricing loop, quote drafting, simulated customer reply, meeting + proposal log.
5. Dashboard: RFP list, lane table with route status, human-decision queue, outbox/inbox, orchestration panel.
