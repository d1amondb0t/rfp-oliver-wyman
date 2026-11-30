# CLAUDE.md

Read [DESIGN.md](DESIGN.md) for the product, data model, routing and workflow decisions before writing code.

## Code style rules

### Comments

* Do not add comments to functions by default. A function's name should be enough to tell what it does.
* Comment a function only when it is genuinely complex. Before adding the comment, try breaking it into smaller, well-named helper functions and calling those instead. Keep the comment only if the complexity remains after that.

### File organization

* Keep types, helper functions and the main functionality in separate files (for example `types.ts`, `*-helper.ts`, and the main module), rather than mixing them in one file.

### Error handling

* Do not add `try`/`catch` unless the function actually needs it, for example to recover, add context, or translate an error at a real boundary. Let errors propagate otherwise.

### Edge-case checks

* Add an edge-case check only when it makes sense for that function's responsibility.
* Before adding a check, look at the callers. If an earlier function in the call path already validates the input, do not repeat the check.

## Project structure

```
app/
  admin/
    page.tsx            the admin board (RFP Response Team dashboard)
    components/         the board's widgets (lane table, decision queue, outbox/inbox, orchestration panel)
  portal/               the customer portal: own RFP list, new RFP form, RFP detail
  (auth)/               login and register pages
  components/           components shared by admin, portal and auth pages
  api/
    [...path]/route.ts  the only API route file: hands every /api request to server/api/router.ts
server/
  api/                  router.ts holds the route table (method + path -> service function) and dispatches
  services/             one file per area (auth-service.ts, rfp-service.ts, ...): parse the request, check the role, call the logic, return the Response
  auth/                 accounts, password hashing, signed login cookie, current-user guards
  rfps/                 handling of RFPs submitted by clients
    routing/            flight graph built from the Transit Table; finds the flights for each lane
    extraction/         reads the raw shipper email text and classifies requested services via the LLM (Groq), with a keyword fallback
  db/                   SQLite schema, migrations, seed and queries
```

* Don't add folders under `app/api/`. A new endpoint is a function in the matching `server/services/*-service.ts` file plus one line in the route table in `server/api/router.ts`.
* Service functions stay thin. All business logic lives in the domain modules in `server/` (`rfps/`, `auth/`, `customers/`).
* Code in `server/` never runs in the browser. Components under `app/admin/` call it only through `app/api/` or server components.
