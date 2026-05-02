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
| Scope                     | Module-scoped `QueryClientProvider` | Global app-level `QueryClientProvider`                                      |

### Next.js 16.1.1 (App Router)

| Rule                                | Correct                                         | Forbidden                               |
| ----------------------------------- | ----------------------------------------------- | --------------------------------------- |
| `searchParams` in Server Components | `const sp = await searchParams`                 | Accessing `searchParams` synchronously  |
| Data fetching in Server Components  | `serverFetch()` from `@/server/fetchWithAuth`   | `axiosInstance` in server context       |
| Data fetching in Client Components  | `axiosInstance` from `@/libs/axios`             | `serverFetch()` in client context       |
| Mutations                           | Server Actions (`'use server'`) + `updateTag()` | Direct API calls from client for writes |
| Cache invalidation                  | `updateTag(CACHE_TAGS.xxx)` — single argument   | `revalidateTag()` with second argument  |

### next-auth 4.24.13

| Rule                | Correct                          | Forbidden                      |
| ------------------- | -------------------------------- | ------------------------------ |
| Server-side session | `getServerSession(authOptions)`  | `getSession()` on server       |
| Client-side session | `getSession()` or `useSession()` | `getServerSession()` on client |
| Token access        | `session.accessToken`            | Any other token field name     |

### React Hook Form + Valibot

| Rule                   | Status                                                                    |
| ---------------------- | ------------------------------------------------------------------------- |
| React Hook Form 7.68.0 | Installed but **not used** — all forms use `useState` + manual validation |
| Valibot 1.2.0          | Installed but **not used**                                                |
| For new modules        | Follow the existing `useState` pattern — do not introduce RHF/Valibot     |

### TanStack Table 8.21.x

| Rule                  | Status                                                                  |
| --------------------- | ----------------------------------------------------------------------- |
| @tanstack/react-table | Installed but **not used** — all tables built with MUI `Table` directly |
| For new modules       | Use MUI `Table`, `TableHead`, `TableBody`, `TableRow`, `TableCell`      |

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

Two SignalR integrations exist in the codebase. Follow the pattern that matches your use case.

### Pattern A — Global Connection (Notifications)

Used when the connection must survive navigation and be available app-wide.

```
src/modules/notifications/
├── components/NotificationInitializer.tsx  ← null-rendering, mounted once in Providers.tsx
├── hooks/useNotificationsRealtime.ts       ← manages HubConnection lifecycle
├── services/notificationService.ts         ← axios REST calls
├── types/notification.types.ts
└── utils/
    ├── handleIncomingNotification.tsx      ← sound + toast (injected callback)
    └── playNotificationSound.ts
```

Key rules:

- `NotificationInitializer` is mounted **once** in `Providers.tsx` — never in a page or component
- `useNotificationsRealtime` creates the connection, registers handlers, and cleans up on unmount
- UX side effects (sound, toast) are injected via `onIncomingNotification` callback — the hook never imports router or locale
- Dispatches to `notificationSlice` only

### Pattern B — Module-Scoped Connection (Audit Logs)

Used when the connection is only needed while a specific module is mounted.

```
src/views/audit-logs/
├── hooks/useAuditLogRealtime.ts   ← starts on mount, stops on unmount
└── services/auditLogHub.ts        ← hub URL + connection factory
```

Key rules:

- Hook is called inside the module container — zero global side effects
- Dispatches to `auditLogSlice` (realtime queue) + invalidates React Query cache

### Shared SignalR Rules (both patterns)

- Always use `accessTokenFactory: () => tokenRef.current` — never embed token in hub URL
- Always check `connection.state === HubConnectionState.Disconnected` before calling `start()`
- Always wrap `stop()` in try/catch
- Use `seenIdsRef` Set for deduplication on reconnect
- Use `withAutomaticReconnect` with exponential backoff
- Use `LongPolling` transport (WebSockets not confirmed available)
- Log connection events in development only (`process.env.NODE_ENV === 'development'`)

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

// ❌ Global QueryClientProvider
// There is no app-level QueryClientProvider — each module wraps its own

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

// ❌ React Hook Form or Valibot
import { useForm } from 'react-hook-form'  // not used in this project
import * as v from 'valibot'               // not used in this project

// ❌ TanStack Table
import { useReactTable } from '@tanstack/react-table'  // not used — use MUI Table

// ❌ Raw useDispatch / useSelector
import { useDispatch, useSelector } from 'react-redux'  // use useAppDispatch / useAppSelector

// ❌ console.log in production code
console.log('user slice', state.data)  // use console.error with context in catch blocks only

// ❌ any types in service/hook files
riskData: any | null  // define proper DTOs
```

---

## 10. Pre-Implementation Checklist

Before writing any code for a new module, verify:

- [ ] Read `package.json` — confirm versions of MUI, React Query, Next.js, next-auth
- [ ] Read the Risk module (`src/views/smss/module6`) as the reference pattern for SSR + CSR hybrid
- [ ] Read the Audit Logs module (`src/views/audit-logs`) as the reference pattern for React Query
- [ ] Read the Notifications module (`src/modules/notifications`) as the reference for SignalR
- [ ] Identify which server queries already exist in `src/server/queries/`
- [ ] Check `src/server/cacheTags.ts` — add new tags before writing queries
- [ ] Check `src/configs/endpointPaths.ts` — add new endpoints before writing services
- [ ] Register new Redux slice in `src/redux-store/index.ts` (if module needs UI state)
- [ ] Confirm no existing module already handles the same data domain
- [ ] Decide: does this module need React Query (complex data, polling) or plain useState (simple CRUD)?
- [ ] Confirm: forms use `useState` + manual validation — do NOT introduce RHF/Valibot
- [ ] Confirm: tables use MUI `Table` directly — do NOT use TanStack Table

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

_Last updated: May 2026 — Architecture analysis pass: React Query scope, SignalR patterns, form handling reality, forbidden library list._
_Applies to: all modules built after the Audit Logs module._
