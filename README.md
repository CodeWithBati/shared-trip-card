# Shared Trip Status Card

A self-contained React component that fetches a trip's state from a mocked API
and lets a visitor register interest in joining.

## Run

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Test scenarios

All states are reachable from the URL without code changes. The dev-only bar at
the top of the page links to each one.

| URL | State |
|---|---|
| `/?scenario=filling` | Trip is filling (default) |
| `/?scenario=forming` | Trip is forming |
| `/?scenario=full` | Trip is full — no form |
| `/?fail=1` | `POST /api/interest` returns an error |
| `/?scenario=filling&fail=1` | Filling + submit failure |

I drove scenarios from the query string rather than a build flag so a reviewer
can reach every fetch and submit state in the running app without touching code.

## Test

```bash
npm test          # vitest run
npm run typecheck # tsc --noEmit
```

## Notes

- **No price is displayed.** This is a public "register interest" view; pricing
  is revealed later in the funnel. The spec calls this out deliberately.
- **Member labels** ("Founder", "Member 1") are structural placeholders from the
  API, not anonymised real names. No names are invented or displayed.
- **API layer is isolated** in `src/api/tripApi.ts`. Components never call
  `fetch()` directly; the API layer throws a typed `ApiError` on any non-2xx
  response (and on `{ ok: false }` from the interest endpoint).
- **MSW** intercepts all API calls in both dev (`src/mocks/browser.ts`) and test
  (`src/mocks/server.ts`). No real backend required.
- **Double-submission** is prevented at two levels: the submit handler is a
  no-op while a request is in flight, and the button is `disabled` during it.
