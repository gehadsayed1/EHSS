# Engineering Golden Rules

> This document is the authoritative reference for all module development in this project.
> Every rule here was established through explicit architectural decisions.
> Do NOT override, reinterpret, or "modernize" these rules without a deliberate version bump.

---

## 1. Locked Version Contract

The following dependency behaviors are confirmed, frozen, and must never be assumed differently.

### MUI 7.3.6

| Rule             | Correct                           | Forbidden                    |
| ---------------- | --------------------------------- | ---------------------------- |
| Grid children    | `<Grid size={{ xs: 12, sm: 6 }}>` | `<Grid item xs={12} sm={6}>` |
| `item` prop      | Does not exist in v7              | Never use                    |
| `container` prop | Still valid                       | —                            |

### @tanstack/react-query 5.80.7

| Rule                      | Correct                             | Forbidden                                                                   |
| ------------------------- | ----------------------------------- | --------------------------------------------------------------------------- |
| Pagination data retention | `placeholderData: (prev) => prev`   | `keepPreviousData: true` (v4 API, removed)                                  |
| Query client creation     | Module-scoped singleton via factory | `new QueryClient()` inside component or `useState(() => new QueryClient())` |

### Next.js 16.1.1 (App Router)

| Rule                                | Correct                                             | Forbidden                               |
| ----------------------------------- | --------------------------------------------------- | --------------------------------------- |
| `searchParams` in Server Components | `const sp = await searchParams`                     | Accessing `searchParams` synchronously  |
| Data fetching in Server Components  | `serverFetch()` from `@/server/fetchWithAuth`       | `axiosInstance` in server context       |
| Data fetching in Client Components  | `axiosInstance` from `@/libs/axios`                 | `serverFetch()` in client context       |
| Mutations                           | Server Actions (`'use server'`) + `revalidateTag()` | Direct API calls from client for writes |

### next-auth 4.24.13

| Rule                | Correct                          | Forbidden                      |
| ------------------- | -------------------------------- | ------------------------------ |
| Server-side session | `getServerSession(authOptions)`  | `getSession()` on server       |
| Client-side session | `getSession()` or `useSession()` | `getServerSession()` on client |
| Token access        | `session.accessToken`            | Any other token field name     |

**These are project-level invariants. Do not re-validate them unless `package.json` version changes or a runtime error proves incompatibility.**

---

## 2. Verification Discipline

### Source of truth priority (in order)

1. Installed version in `package.json`
2. Official docs for **that exact version**
3. Existing patterns already used in the codebase

### Forbidden verification behaviors

- Do NOT use web search to re-confirm already established facts
- Do NOT reinterpret existing fixes as validation of correctness
- Do NOT assume consistency across files implies correctness
- Do NOT "upgrade mentally" parts of the stack during implementation
- External search is only for **genuine uncertainty**, not post-hoc validation

### Decision rule

> Once a version is confirmed from `package.json`, that is the source of truth.
> Stop. Do not gather more proof.

---

## 3. Architecture Reference: The Risk Module Standard

The Risk Management module (`src/views/smss/module6`) is the **canonical reference** for all new modules. Every new module must mirror its structure unless explicitly instructed otherwise.

### SSR + Client Hybrid Pattern

```
Server Component page (page.tsx)
  └── reads searchParams (awaited)
  └── calls serverFetch() via server/queries/*.ts
  └── passes initialData as prop to client container
      └── Client Container (*Container.tsx)
            └── owns all interaction state
            └── delegates rendering to presentational components
                  ├── *Table.tsx       (zero state, pure props)
                  ├── *Filters.tsx     (zero state, pure props)
                  └── *Modal.tsx       (zero state, pure props)
```

### Data fetching rules

| Layer              | Tool                            | Location                                  |
| ------------------ | ------------------------------- | ----------------------------------------- |
| SSR initial load   | `serverFetch()`                 | `src/server/queries/*.ts`                 |
| Client reads       | `axiosInstance`                 | `src/services/*.ts` or module `services/` |
| Mutations          | Server Actions                  | `src/server/actions/*.ts`                 |
| Cache invalidation | `revalidateTag(CACHE_TAGS.xxx)` | Inside Server Actions only                |

### Cache tags

All cache tags must be registered in `src/server/cacheTags.ts`. No magic strings anywhere else.

---

## 4. React Query Rules (Audit Logs Module Pattern)

React Query is **module-scoped only**. It must not be introduced globally.

### QueryClient

```ts
// CORRECT — module-scoped singleton factory
// src/views/[module]/lib/queryClient.ts
let _queryClient: QueryClient | null = null

export function get[Module]QueryClient(): QueryClient {
  if (!_queryClient) {
    _queryClient = new QueryClient({ ... })
  }
  return _queryClient
}
```

```ts
// FORBIDDEN — never do this
const [queryClient] = useState(() => new QueryClient())
// or
const queryClient = new QueryClient() // inside component
```

### Query Key Factory

All query keys must come from a centralized factory file:

```ts
// src/views/[module]/lib/queryKeys.ts
export const [module]Keys = {
  all: ['[module]'] as const,
  lists: () => [...[module]Keys.all, 'list'] as const,
  list: (params: Params) => [...[module]Keys.lists(), params] as const,
  stats: (params: StatsParams) => [...[module]Keys.all, 'stats', params] as const,
  detail: (id: string) => [...[module]Keys.all, 'detail', id] as const,
} as const
```

No inline string arrays in `useQuery` calls. No magic strings.

### Params Builder

SSR and client must use the **same** params construction function:

```ts
// src/views/[module]/lib/params.ts
export function build[Module]QueryParams(input: Input): Params { ... }
export function build[Module]QueryParamsFromUrl(sp: RawSearchParams): Params { ... }
```

- `build[Module]QueryParams` → used by React Query hooks (client)
- `build[Module]QueryParamsFromUrl` → used by SSR page (server)
- Both delegate to the same normalization logic
- Empty strings are always stripped before sending to API

### Statistics isolation

Stats queries must use a key **completely separate** from list keys:

```ts
// CORRECT
queryKey: moduleKeys.stats({ from, to }) // ['module', 'stats', { from, to }]

// WRONG — stats nested under list
queryKey: [...moduleKeys.lists(), 'stats'] // would invalidate on list changes
```

Stats `staleTime` must be longer than list `staleTime` (e.g. 5 min vs 60 sec).

---

## 5. State Ownership Rules

These rules are non-negotiable. Violating them creates duplicate sources of truth.

| State type                | Owner                                               | Never in               |
| ------------------------- | --------------------------------------------------- | ---------------------- |
| Table / list data         | React Query                                         | Redux, `useState`      |
| Filters                   | URL only (via `useSearchParams` + `router.replace`) | Redux, component state |
| Pagination                | URL only                                            | Redux, component state |
| Sort order                | Local `useState` in container                       | URL, Redux             |
| Selected row / modal open | Redux slice                                         | React Query, URL       |
| Realtime queue            | Redux slice                                         | React Query            |
| Stats panel toggle        | Local `useState`                                    | URL, Redux             |
| SSR initial data          | Prop from Server Component                          | Fetched again on mount |

### Redux scope

Redux is for **cross-component UI state and realtime queues only**. It must never hold:

- Paginated list data
- Filter values
- Data that React Query already owns

---

## 6. SignalR Architecture Rules

> SignalR is not yet wired. This section defines the pattern to follow when it is.

### Singleton manager (not per-component)

```ts
// src/services/signalRManager.ts
// One HubConnection per hub URL, created once, shared via subscriber pattern
```

### Lifecycle rules

- Components **never** call `connection.start()` or `connection.stop()` directly
- Components call `manager.on(event, handler)` on mount, `manager.off(event, handler)` on unmount
- The manager calls `start()` when the first subscriber registers
- The manager calls `stop()` only when subscriber count reaches zero
- Always check `connection.state` before calling `start()` — never call if `Connecting` or `Connected`

### Error prevention

The `"Failed to start the HttpConnection before stop() was called"` error is caused by React cleanup functions calling `stop()` on a connection that hasn't finished starting. Prevention:

1. Guard `stop()` with a state check: only call when `Connected` or `Connecting`
2. Wrap `stop()` in try/catch
3. Use `accessTokenFactory` (not query string) for token delivery — avoids stale token on reconnect

### Redux integration

SignalR events dispatch to Redux only:

```ts
connection.on('ReceiveAuditLog', data => dispatch(enqueueRealtimeLog(data)))
```

React Query cache is updated by calling `refetch()` when the user acknowledges the banner — not directly from the SignalR handler.

---

## 7. Pagination Contract

All pagination goes through `src/lib/pagination.ts`. No inline `page + 1` or `page - 1` anywhere.

| Context           | Convention                | Utility             |
| ----------------- | ------------------------- | ------------------- |
| URL / API         | 1-based                   | `toUrlPage(uiPage)` |
| MUI Table / UI    | 0-based                   | `toUiPage(urlPage)` |
| SSR page parsing  | `parsePage(sp)` → 1-based | `parsePage()`       |
| Default page size | `DEFAULT_PAGE_SIZE` (10)  | Imported constant   |

---

## 8. Folder Structure Contract

New modules must follow this structure:

```
src/
├── app/[lang]/(modules)/[module-name]/
│   └── list/
│       └── page.tsx                    ← SSR Server Component only
│
├── server/
│   ├── queries/[module]Queries.ts      ← serverFetch wrappers, tagged cache
│   └── actions/[module]Actions.ts      ← Server Actions for mutations
│
└── views/[module-name]/
    ├── types/
    │   └── [module].types.ts           ← All types, no imports from outside module
    ├── services/
    │   └── [module].api.ts             ← axiosInstance calls only
    ├── lib/
    │   ├── queryClient.ts              ← Singleton QueryClient factory
    │   ├── queryKeys.ts                ← Key factory, all keys here
    │   └── params.ts                   ← buildQueryParams + buildQueryParamsFromUrl
    ├── hooks/
    │   ├── use[Module]s.ts             ← React Query list hook
    │   ├── use[Module]Stats.ts         ← React Query stats hook (isolated)
    │   └── use[Module]Filters.ts       ← URL-synced filter state
    ├── state/
    │   └── [module]Slice.ts            ← Redux: UI state + realtime queue only
    ├── components/
    │   ├── [Module]Table.tsx           ← Presentational, zero state
    │   ├── [Module]Filters.tsx         ← Presentational, zero state
    │   ├── [Module]Stats.tsx           ← Uses isolated stats hook
    │   ├── [Module]DetailsModal.tsx    ← On-demand detail fetch
    │   └── [Module]ExportButton.tsx    ← Blob download
    └── containers/
        └── [Module]Container.tsx       ← Orchestration, QueryClientProvider wrapper
```

---

## 9. Forbidden Patterns (Global)

These are banned across the entire codebase:

```ts
// ❌ Magic string query keys
queryKey: ['auditLogs', 'list', params]  // use auditLogKeys.list(params)

// ❌ Inline param construction in hooks or pages
params: { Page: page + 1, PageSize: 10 }  // use buildQueryParams()

// ❌ keepPreviousData (React Query v4 API)
keepPreviousData: true

// ❌ Grid item prop (MUI v7)
<Grid item xs={12}>  // use <Grid size={{ xs: 12 }}>

// ❌ QueryClient in component scope
const [qc] = useState(() => new QueryClient())

// ❌ serverFetch in client components
import { serverFetch } from '@/server/fetchWithAuth'  // in 'use client' file

// ❌ axiosInstance in server queries
import axiosInstance from '@/libs/axios'  // in src/server/queries/*.ts

// ❌ List data in Redux
dispatch(setLogs(response.items))  // React Query owns list data

// ❌ Filter state in useState inside components
const [search, setSearch] = useState('')  // URL owns filter state

// ❌ Inline page arithmetic
Page: page + 1  // use toUrlPage(page)
```

---

## 10. Pre-Implementation Checklist

Before writing any code for a new module, verify:

- [ ] Read `package.json` — confirm versions of MUI, React Query, Next.js, next-auth
- [ ] Read the Risk module (`src/views/smss/module6`) as the reference pattern
- [ ] Identify which server queries already exist in `src/server/queries/`
- [ ] Check `src/server/cacheTags.ts` — add new tags before writing queries
- [ ] Check `src/configs/endpointPaths.ts` — add new endpoints before writing services
- [ ] Register new Redux slice in `src/redux-store/index.ts`
- [ ] Confirm no existing module already handles the same data domain

---

## 11. i18n Translation Rules

Translation is a **presentation concern only**. It must never touch the data layer.

### Layer boundary — strict

| Layer                                                                 | Translation allowed?               |
| --------------------------------------------------------------------- | ---------------------------------- |
| UI components (`*.tsx` in `components/`, `containers/`)               | ✅ Yes                             |
| Presentation hook (`use[Module]Translations.ts`)                      | ✅ Yes — only bridge to dictionary |
| Data hooks (`useAuditLogs`, `useAuditLogStats`, `useAuditLogFilters`) | ❌ Never                           |
| API service (`auditLog.api.ts`)                                       | ❌ Never                           |
| Params builder (`params.ts`)                                          | ❌ Never                           |
| Query key factory (`queryKeys.ts`)                                    | ❌ Never                           |
| Redux slices                                                          | ❌ Never                           |
| SSR queries (`server/queries/*.ts`)                                   | ❌ Never                           |

### What must NEVER be translated

- API response values (action names, entity names, IDs)
- Filter values sent to the API
- URL parameters
- Query keys
- Redux state values
- Enum values used in logic

### Translation hook pattern

Each module gets one translation hook that reads from `DictionaryContext`:

```ts
// src/views/[module]/hooks/use[Module]Translations.ts
const FALLBACK = { /* English strings */ } as const
export type [Module]Translations = typeof FALLBACK

export function use[Module]Translations(): [Module]Translations {
  const dictionary = useDictionary()
  const t = (dictionary as any)?.[moduleKey]
  if (!t) return FALLBACK
  // Merge dictionary over fallback — missing keys fall back gracefully
  return { ...FALLBACK, ...t, nested: { ...FALLBACK.nested, ...t.nested } }
}
```

Rules:

- Always define a typed `FALLBACK` constant with English strings
- Merge dictionary over fallback — never crash on missing keys
- Return a typed object — no raw string lookups in components
- This hook is the **only** file in the module that imports `useDictionary`

### Dictionary structure

All module translations live as a **top-level key** in both `en.json` and `ar.json`:

```json
{
  "auditLogs": {
    "page":    { "title": "...", "subtitle": "..." },
    "table":   { "columns": { ... }, "empty": "...", "tooltips": { ... } },
    "filters": { "title": "...", "search": "...", "chips": { ... }, ... },
    "stats":   { "totalLogs": "...", "actionDistribution": "...", ... },
    "modal":   { "title": "...", "fields": { ... }, "status": { ... }, ... },
    "export":  { "button": "...", "loading": "...", "tooltip": "..." },
    "banner":  { "newLogs": "...", "newLogsPlural": "...", "refresh": "..." },
    "errors":  { "loadFailed": "...", "refreshFailed": "..." },
    "header":  { "showStats": "...", "hideStats": "..." }
  }
}
```

### Forbidden patterns

```ts
// ❌ Translation in a data hook
export function useAuditLogs() {
  const t = useAuditLogTranslations() // FORBIDDEN
}

// ❌ Translating API response values
<Chip label={t(log.action)} />  // log.action is a backend value — never translate

// ❌ Translating filter values before sending to API
params.entityName = t(filters.entityName)  // FORBIDDEN

// ✅ Correct — translate the label, pass the raw value to the API unchanged
<Typography>{t.filters.entity}</Typography>
<TextField value={filters.entityName} onChange={...} />
```

---

_Last updated: Phase 4 — i18n translation layer added to Audit Logs module._
_Applies to: all modules built after the Audit Logs module._
