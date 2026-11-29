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
  api/
    rfps/               route handlers only: parse the request, call into server/, return the response
server/
  rfps/                 handling of RFPs submitted by clients
    routing/            flight graph built from the Transit Table; finds the flights for each lane
    extraction/         reads the raw shipper email text and classifies requested services via the LLM (Groq), with a keyword fallback
  db/                   SQLite schema, migrations, seed and queries
```

* Route handlers in `app/api/` stay thin. All business logic lives in `server/`.
* Code in `server/` never runs in the browser. Components under `app/admin/` call it only through `app/api/` or server components.
