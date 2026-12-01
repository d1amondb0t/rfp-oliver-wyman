# Air Freight RFP Desk

A web app where shippers (customers) submit air freight RFPs and the RFP Response Team (admins) routes, prices and answers them. Built with Next.js, SQLite (Drizzle ORM) and Groq for the LLM steps.

- [How to run](#how-to-run)
- [Database schema](#database-schema)
- [Workflows](#workflows)
- [Scripts reference](#scripts-reference)

## How to run

You need [Docker](https://docs.docker.com/get-docker/) and Python 3 (only for the admin script, which uses the standard library).

The admin and flight steps both talk to the running app (one calls its API, the other writes into the database it creates), so the app is started first.

### 0. Configure the environment

Create `.env.local` in the project root:

```dotenv
GROQ_API_KEY=<your Groq API key>
AUTH_SECRET=<any long random string>
ADMIN_SETUP_TOKEN=<another long random string>
```

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | Used to classify the services in a shipper's email and to write the Pricing team's reply. |
| `AUTH_SECRET` | Signs the login cookie. |
| `ADMIN_SETUP_TOKEN` | Shared secret for creating admins. If it isn't set, admin creation is disabled. |

To generate a random string:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

### 1. Start the app

```bash
docker compose up -d
```

The first start installs dependencies and builds the app, which takes a few minutes. Follow it with `docker compose logs -f app` until it says `Ready`. The app is then at <http://localhost:3000> (set `APP_PORT` to use another port).

On startup the app applies the database migrations, so `data/rfp.db` (kept in the `db_data` Docker volume) exists from then on.

### 2. Create an admin

Admins (the RFP Response Team) can't sign up in the UI. Create one with:

```powershell
$env:ADMIN_SETUP_TOKEN = "<same value as in .env.local>"
python scripts/create_admin.py --email ops@example.com --name "Ops Admin"
```

On macOS/Linux, use `export ADMIN_SETUP_TOKEN=...` instead. The script asks for a password (at least 8 characters). Log in with it at <http://localhost:3000/login>; admins land on `/admin`.

Customers create their own accounts at `/register` and land on `/portal`.

### 3. Load the flights (origins and destinations)

Routing needs the carrier's Transit Table: which airports exist and which flights connect them. Import it into the app's database with a throwaway Python container that shares the app's volumes:

```powershell
docker run --rm --volumes-from $(docker compose ps -q app) -w /app python:3.12-slim sh -c "pip install -q -r scripts/requirements.txt && python scripts/import_flights.py Air_Freight_RFP_Mock_Data.xlsx data/rfp.db"
```

Then restart the app, because it loads the flight graph into memory when it starts:

```bash
docker compose restart app
```

Running the import again with the same file changes nothing. See [Import flights](#import-flights-scriptsimport_flightspy) for the file format.

### Stopping and resetting

```bash
docker compose down
```

`docker compose down -v` also deletes the database volume, so you start again from step 1.

## Database schema

SQLite, defined in [server/db/schema.ts](server/db/schema.ts) with migrations in [server/db/migrations](server/db/migrations).

```mermaid
erDiagram
    customers ||--o| users : "logs in as"
    customers ||--o{ rfps : submits
    rfp_statuses ||--o{ rfps : "status of"
    rfps ||--o{ lanes : contains
    airports ||--o{ lanes : "origin / destination"
    airports ||--o{ flights : "origin / destination"
    lanes ||--o{ route_legs : "routed through"
    rfps ||--o{ messages : "email thread"
    lanes ||--o{ lane_prices : "priced at"
    messages ||--o{ lane_prices : "price quoted in"
    lanes ||--o{ leg_prices : "leg priced at"
    messages ||--o{ leg_prices : "price quoted in"
    rfps ||--o| quotes : "answered by"
    messages |o--o| quotes : "sent as"
    rfps ||--o{ llm_calls : "LLM requests for"

    customers {
        int id PK
        text name
        text email UK
    }
    users {
        int id PK
        text email UK
        text name
        text password_hash
        text role "admin | customer"
        int customer_id FK "set only for customers"
    }
    rfp_statuses {
        text code PK
        text label
        int sort_order
    }
    rfps {
        int id PK
        int customer_id FK
        text status FK
        text raw_email
        text source_file
        text received_at
    }
    lanes {
        int id PK
        int rfp_id FK
        int line_no
        text origin FK
        text destination FK
        real tons
        int max_transit_days
        json requirements "service, evidence, fulfilled"
        text route_status "full | late | missing_services | unreachable"
        int total_days
    }
    airports {
        text code PK "IATA, 3 letters"
        text name
    }
    flights {
        int id PK
        text origin FK
        text destination FK
        int transit_days
        json services "TEMP, DG, HV, FRAG, OVS"
    }
    route_legs {
        int lane_id PK
        int position PK
        text origin
        text destination
    }
    messages {
        int id PK
        int rfp_id FK
        text direction "outbound | inbound"
        text counterparty "pricing_team | customer"
        text subject
        text body
    }
    lane_prices {
        int id PK
        int lane_id FK
        int message_id FK
        real price_per_ton
    }
    leg_prices {
        int id PK
        int lane_id FK
        int position
        int message_id FK
        real price_per_ton
    }
    quotes {
        int id PK
        int rfp_id FK "one quote per RFP"
        text subject
        text body
        real total_price
        int sent_message_id FK "null while a draft"
    }
    llm_calls {
        int id PK
        int rfp_id FK
        text call_type "service_extraction | pricing_reply"
        text system_prompt
        text user_prompt
        text output "null if Groq returned nothing"
        text error "null if the output was valid"
        text created_at
    }
```

How the tables fit together:

- **Accounts.** A `users` row is either an `admin` or a `customer`. A customer user is linked to exactly one `customers` row; an admin has none.
- **Network.** `airports` and `flights` come from the Transit Table import. Each flight is one origin → destination connection with its transit days and the special services it supports.
- **RFP.** An `rfps` row belongs to a customer and holds the raw shipper email. Its `lanes` say what to move (origin, destination, tons, maximum transit days) and which services the email asks for. `route_legs` is the chosen route for a lane, one row per flight, in order.
- **Pricing.** `messages` is the RFP's email thread with the Pricing team and the customer. `lane_prices` and `leg_prices` are the prices per ton quoted in a Pricing team message.
- **Quote.** `quotes` is the single answer to the customer for an RFP. It's a draft until it's sent, when `sent_message_id` points at the outbound message.
- **LLM log.** `llm_calls` has one row per request sent to Groq: which RFP it was for, the call type (`service_extraction` classifies the shipper's email, `pricing_reply` writes the Pricing team's reply), the prompts sent and the output returned. A retry is its own row, and `error` says why an attempt was rejected. Admins see it at `/admin/llm-calls` (the **LLM calls** link in the header), with the customer for each RFP.

An RFP moves through these statuses (`rfp_statuses`):

```mermaid
stateDiagram-v2
    [*] --> received: customer submits
    received --> parsed: LLM classifies services
    received --> needs_review: LLM fails
    parsed --> routed: fastest route found
    routed --> awaiting_pricing
    awaiting_pricing --> priced: admin requests pricing
    priced --> quote_sent: admin sends quote
    quote_sent --> accepted: customer accepts
    quote_sent --> rejected: customer rejects
```

## Workflows

### Customer

```mermaid
sequenceDiagram
    actor C as Customer
    participant UI as Browser
    participant S as Server
    participant DB as SQLite
    participant LLM as Groq LLM

    C->>UI: Enter email and password at /login
    UI->>S: POST /api/auth/login
    S->>DB: Find user, check password hash
    alt Credentials are wrong
        S-->>UI: 401, show error
    else Credentials are good
        S-->>UI: Set signed login cookie
        UI->>C: Redirect to /portal
    end

    C->>UI: Open /portal
    UI->>S: Load my RFPs
    S->>DB: RFPs for this customer
    S-->>C: List of my RFPs and their status

    opt Consult an existing RFP
        C->>UI: Click an RFP
        UI->>S: Load /portal/rfps/:id
        S-->>C: Lanes, route, quote if one was sent
    end

    opt Create a new RFP
        C->>UI: Fill origin, destination, tons, max transit days, requirements email
        UI->>S: POST /api/rfps
        S->>DB: Save RFP and lane (received)
        S->>LLM: Classify the email into the 5 services
        LLM-->>S: TEMP, DG, HV, FRAG, OVS + evidence
        S->>DB: Save requirements (parsed)
        S->>S: Find the fastest route that offers those services, else the fastest route at all
        S->>DB: Save route legs (routed, then awaiting pricing)
        S-->>C: RFP created
    end

    Note over C,S: The RFP Response Team prices it and sends a quote (see Admin)

    C->>UI: Open the RFP, read the quote
    C->>UI: Accept or reject, optional comment
    UI->>S: POST /api/rfps/:id/quote/response
    S->>DB: Save the reply as an inbound message, set accepted or rejected
    S-->>C: Decision recorded
```

The 5 service categories the LLM classifies requirements into:

| Code | Service |
|---|---|
| `TEMP` | Temperature controlled (2-8 C) |
| `DG` | Dangerous goods |
| `HV` | High-value security |
| `FRAG` | Fragile handling |
| `OVS` | Oversized cargo |

If the LLM call fails after 3 attempts, the RFP is saved as **Needs human review** instead of being routed.

A service counts as met only if every flight on the route offers it. Routing picks the fastest route (fewest transit days) whose flights all offer the requested services. If no such route exists, it falls back to the fastest route ignoring services, and the services it can't offer are marked as not met in the quote and left out of the price. Each lane gets a route status:

| Route status | Meaning |
|---|---|
| `full` | Every requested service is met and the route is within the maximum transit days |
| `late` | Every requested service is met, but the route takes longer than the maximum |
| `missing_services` | The fastest route doesn't offer every requested service on every flight |
| `unreachable` | No sequence of flights connects the origin to the destination |

### Admin (RFP Response Team)

```mermaid
sequenceDiagram
    actor A as Admin
    participant UI as Browser
    participant S as Server
    participant DB as SQLite
    participant LLM as Groq LLM

    A->>UI: Enter email and password at /login
    UI->>S: POST /api/auth/login
    S->>DB: Find user, check password hash
    S-->>UI: Set signed login cookie, home page for the role
    UI->>A: Redirect to /admin

    A->>UI: Open /admin
    UI->>S: Load the board (checks the login is an admin)
    S->>DB: All customers with all their RFPs
    S-->>A: RFPs grouped by customer, newest first

    A->>UI: Click an RFP
    UI->>S: Load /admin/rfps/:id
    S->>DB: Lanes, requirements, route, messages, prices, quote
    S-->>A: RFP detail

    A->>UI: Request pricing
    UI->>S: POST /api/rfps/:id/pricing
    S->>S: Build the request email and the price per leg
    S->>LLM: Write the Pricing team's reply
    LLM-->>S: Reply email
    S->>DB: Save both messages, lane and leg prices, quote draft (priced)
    S-->>A: Pricing exchange and a draft quote

    opt Edit the quote
        A->>UI: Change subject or body
        UI->>S: POST /api/rfps/:id/quote
        S->>DB: Update the draft
    end

    A->>UI: Send quote
    UI->>S: POST /api/rfps/:id/quote/send
    S->>DB: Save outbound message to the customer (quote sent)
    S-->>A: Quote sent

    Note over A,S: The customer accepts or rejects, and the reply shows in the RFP's messages
```

## Scripts reference

Standalone helper scripts live in `scripts/`, outside the Next.js app.

### Import flights (`scripts/import_flights.py`)

Loads the carrier's Transit Table into the SQLite database: the `airports` and `flights` tables that routing uses as its graph.

**Input:** an `.xlsx` (reads the `Transit Table` sheet by default) or a `.csv` with these columns:

| Column | Example |
|---|---|
| `Origin (airport)` | `JFK` |
| `Destination (airport)` | `ORD` |
| `Transit time (days)` | `10` |
| `Available special requirements` | `Fragile handling; Oversized cargo` |

Special requirements are `;`-separated and stored as the service codes listed under [Customer](#customer).

**What it does for each row:**
1. Creates the origin and destination airports if they don't exist yet; existing airports are left alone.
2. Adds the flight if that origin → destination connection doesn't exist yet.
3. If the connection exists with different transit days or special requirements, updates it (a connection is unique per origin and destination); if it's identical, does nothing.

Everything runs in one transaction, so running it twice on the same file changes nothing the second time. An unknown special requirement label stops the import before anything is written.

Options: `--sheet "<name>"` to read a different sheet of an `.xlsx`.

Output: `Read 100 flights from Air_Freight_RFP_Mock_Data.xlsx. Airports added: 20. Flights added: 100, updated: 0, unchanged: 0.`

**Running it outside Docker** (with `npm run dev`, which creates `data/rfp.db` in the project folder):

```powershell
python -m venv scripts/.venv
scripts/.venv/Scripts/python -m pip install -r scripts/requirements.txt
scripts/.venv/Scripts/python scripts/import_flights.py Air_Freight_RFP_Mock_Data.xlsx data/rfp.db
```

### Create an admin (`scripts/create_admin.py`)

Sends the admin's name, email and password to `POST /api/admins` with `ADMIN_SETUP_TOKEN` as a Bearer token. The admin is created only if no account with that email exists yet; otherwise the script exits with an error and changes nothing.

It prompts for the password, or reads `ADMIN_PASSWORD` if set. Options: `--url` (default `http://localhost:3000`), `--token` instead of the environment variable.
