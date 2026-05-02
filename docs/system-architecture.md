# EHSS — System Architecture & Infrastructure

> Stack: Next.js 16, React 19, MUI v7, TypeScript 5, .NET backend  
> Base template: Materio MUI Next.js Admin Template v6.0.2

---

## 1. Tech Stack

| Layer             | Technology                     | Version     | Notes                                                                        |
| ----------------- | ------------------------------ | ----------- | ---------------------------------------------------------------------------- |
| Framework         | Next.js (App Router)           | 16.1.1      |                                                                              |
| UI Library        | React                          | 19.2.1      |                                                                              |
| Component Library | MUI (Material UI)              | 7.3.6       |                                                                              |
| Language          | TypeScript                     | 5.9.3       |                                                                              |
| Styling           | Emotion + Tailwind CSS         | 4.x         |                                                                              |
| Auth              | NextAuth.js                    | 4.24.13     |                                                                              |
| HTTP Client       | Axios                          | 1.5.x       |                                                                              |
| Forms             | React Hook Form                | 7.68.0      | ⚠️ Installed but **not used** — all forms use `useState` + manual validation |
| Validation        | Valibot                        | 1.2.0       | ⚠️ Installed but **not used**                                                |
| State (global)    | Redux Toolkit                  | 2.11.x      | UI state + realtime queues only — never list data                            |
| Data Fetching     | TanStack React Query           | 5.80.7      | ⚠️ Used in **Audit Logs module only** — not global                           |
| ORM               | Prisma                         | 6.19.x      |                                                                              |
| Icons             | Remix Icon (`ri-*`)            | via CSS     |                                                                              |
| Maps              | Leaflet + React Leaflet        | 1.9.x       |                                                                              |
| Signatures        | react-signature-canvas         | 1.1.x       |                                                                              |
| File Upload       | react-dropzone                 | 14.3.x      |                                                                              |
| Real-Time         | SignalR (`@microsoft/signalr`) | 10.x        | Notifications (global) + Audit Logs (module-scoped)                          |
| PDF/Export        | jsPDF + html2canvas            | 4.x / 1.4.x |                                                                              |
| Rich Text         | TipTap                         | 3.x         |                                                                              |
| Charts            | ApexCharts (legacy) + Recharts | —           |                                                                              |
| Tables            | TanStack Table                 | 8.21.x      | ⚠️ Installed but **not used** — tables built with MUI `Table` directly       |
| Date Picker       | react-datepicker               | 8.9.x       |                                                                              |

---

## 2. Project Structure

```
EHSS_Front/
├── src/
│   ├── app/                        ← Next.js App Router
│   │   ├── [lang]/                 ← Locale segment (en | ar)
│   │   │   ├── (blank-layout-pages)/  ← Auth pages (no sidebar)
│   │   │   ├── (dashboard)/(private)/ ← Standard dashboard pages
│   │   │   └── (modules)/          ← EHSS business modules
│   │   ├── api/                    ← API route handlers
│   │   │   ├── auth/[...nextauth]/ ← NextAuth handler
│   │   │   └── [...path]/          ← Catch-all proxy (legacy)
│   │   └── front-pages/            ← Public landing pages
│   │
│   ├── server/                     ← Server-only code
│   │   ├── fetchWithAuth.ts        ← Authenticated SSR fetch
│   │   ├── cacheTags.ts            ← Cache tag registry
│   │   ├── queries/                ← SSR data queries
│   │   └── actions/                ← Server Actions (mutations)
│   │
│   ├── modules/                    ← Self-contained feature modules
│   │   └── notifications/          ← Notifications module (components/hooks/services/types/utils)
│   │
│   ├── views/                      ← Page-level view components
│   │   ├── smss/                   ← EHSS module views
│   │   │   └── module6/            ← Risk Management
│   │   ├── audit-logs/             ← Audit Logs module (self-contained, uses React Query)
│   │   │   ├── components/         ← Presentational components
│   │   │   ├── containers/         ← Orchestration layer (QueryClientProvider)
│   │   │   ├── hooks/              ← React Query hooks + filter/realtime hooks
│   │   │   ├── lib/                ← QueryClient singleton, query keys, params builder
│   │   │   ├── services/           ← axios API calls + SignalR hub
│   │   │   ├── state/              ← Redux slice (UI state only)
│   │   │   └── types/              ← All TypeScript types
│   │   ├── incidents/              ← Incident management
│   │   ├── apps/                   ← Standard app views
│   │   ├── dashboards/             ← Dashboard views
│   │   └── landing/                ← Landing dashboard
│   │
│   ├── components/                 ← Shared UI components
│   │   ├── ssmsComponents/         ← EHSS-specific shared components
│   │   ├── layout/                 ← Layout components (nav, header, footer)
│   │   ├── card-statistics/        ← Stat card variants
│   │   ├── dashboard/              ← Dashboard chart components
│   │   ├── dialogs/                ← Reusable dialog components
│   │   ├── theme/                  ← Theme provider + config
│   │   └── reports/                ← Report template components
│   │
│   ├── services/                   ← Axios-based API service functions
│   │   ├── riskService.ts
│   │   ├── jsaService.ts
│   │   ├── hazardService.ts
│   │   ├── controlService.ts
│   │   ├── incident/               ← Incident service modules
│   │   └── (companyDataModule)/    ← Company data services
│   │
│   ├── hooks/                      ← Cross-module custom hooks
│   │   ├── useIncidents.ts         ← Manual fetch hook (useState/useEffect pattern)
│   │   └── use*Translations.ts     ← Module translation hooks
│   ├── contexts/                   ← React contexts
│   ├── types/                      ← TypeScript type definitions
│   │   ├── risk/                   ← Risk domain types
│   │   ├── incidents/              ← Incident domain types
│   │   ├── jsa/                    ← JSA domain types
│   │   └── smss/                   ← SMSS module types
│   │
│   ├── lib/                        ← Pure utility functions
│   │   ├── pagination.ts           ← Pagination utilities
│   │   └── locale.ts               ← Locale normalization
│   │
│   ├── configs/                    ← App configuration
│   │   ├── i18n.ts                 ← Locale config
│   │   ├── themeConfig.ts          ← Theme defaults
│   │   ├── endpointPaths.ts        ← API endpoint registry (all paths here — no magic strings)
│   │   └── primaryColorConfig.ts   ← Primary color options
│   │
│   ├── data/
│   │   ├── dictionaries/           ← en.json + ar.json translations
│   │   └── navigation/             ← Menu data (vertical + horizontal)
│   │
│   ├── libs/                       ← Third-party integrations
│   │   ├── axios.ts                ← Authenticated axios instance
│   │   ├── auth.ts                 ← NextAuth options
│   │   ├── redux/hooks.ts          ← Typed useAppDispatch / useAppSelector
│   │   └── styles/                 ← Global style overrides
│   │
│   ├── utils/                      ← Utility functions
│   │   ├── riskCalculation.ts      ← Risk score calculation
│   │   ├── riskLifecycle.ts        ← Risk status resolution
│   │   └── i18n.ts                 ← i18n URL helpers
│   │
│   └── redux-store/                ← Redux store setup
│       ├── index.ts                ← configureStore + type exports
│       ├── ReduxProvider.tsx       ← Provider + session-driven user fetch
│       └── slices/                 ← All Redux slices
│
├── public/                         ← Static assets
│   └── images/                     ← Images, logos, hazard icons
│
├── docs/                           ← Documentation (gitignored)
├── next.config.ts                  ← Next.js config
├── package.json
├── tsconfig.json
└── .env                            ← Environment variables
```

---

## 3. Routing Architecture

### URL Structure

```
/[lang]/(route-group)/module/sub-page
```

- `[lang]` — `en` or `ar` (default: `ar`)
- Route groups `(blank-layout-pages)`, `(dashboard)`, `(modules)` — layout grouping only, not in URL

### Redirects (next.config.ts)

| From                         | To                          |
| ---------------------------- | --------------------------- |
| `/`                          | `/ar/dashboards/landing`    |
| `/:lang`                     | `/:lang/dashboards/landing` |
| `/:lang/dashboard`           | `/:lang/dashboards/landing` |
| Any path without lang prefix | `/ar/:path*`                |

### Module Routes

```
/[lang]/risk-management/risk-listing
/[lang]/risk-management/controls-management
/[lang]/risk-management/hazard-identification
/[lang]/risk-management/job-risk-analysis
/[lang]/risk-management/job-risk-analysis/create
/[lang]/risk-management/job-risk-analysis/[id]
/[lang]/risk-management/risk-review-monitoring
/[lang]/risk-management/statistics
/[lang]/incidents
/[lang]/incidents/[id]
/[lang]/incidents/dashboard
/[lang]/master-data-compliance-management/...
/[lang]/operations-safety/...
```

---

## 4. Provider Stack

The app wraps all pages in a layered provider stack (`src/components/Providers.tsx`):

```
NextAuthProvider          ← Session management
  └── VerticalNavProvider ← Navigation state
        └── SettingsProvider ← Theme settings (from cookie)
              └── ThemeProvider ← MUI theme + direction
                    └── ReduxProvider ← Redux store + session-driven user/permissions fetch
                          ├── NotificationInitializer ← SignalR connection + initial notification fetch (auth only)
                          └── {children}
                    └── AppReactToastify ← Toast notifications
```

`NotificationInitializer` is a `null`-rendering Client Component mounted once at the root. It owns the global SignalR connection for notifications and pre-fetches the initial notification list into Redux. It is only rendered when a session exists.

---

## 5. Authentication

- **Provider:** NextAuth.js v4 with JWT strategy
- **Config:** `src/libs/auth.ts`
- **Session shape:** includes `accessToken` (JWT from .NET backend)
- **Server-side:** `getServerSession(authOptions)` in `serverFetch` and Server Components
- **Client-side:** `useSession()` hook from `next-auth/react`
- **Token injection:** `axiosInstance` interceptor adds `Authorization: Bearer <token>`
- **Route protection:** Next.js middleware (covers `(dashboard)` and `(modules)` route groups)

---

## 6. Data Fetching Strategy

### Two Patterns in Use

#### Pattern A — SSR + CSR Hybrid (Risk Management, Lookups, newer modules)

```
page.tsx (Server Component)
  └── serverFetch() via src/server/queries/*.ts
        ↓ tagged with CACHE_TAGS.*
        ↓ passes initialData + lookup props to client component
Client Component ('use client')
  └── seeds state from SSR props
  └── hasHydratedRef skips first fetch
  └── subsequent interactions → axios (CSR reads)
  └── mutations → Server Actions only
```

#### Pattern B — CSR Only (older modules: Incidents, etc.)

```
page.tsx (thin shell)
  └── renders 'use client' view component
        └── useState + useEffect on mount → axios → API
        └── manual abort controller for cancellation
```

#### Pattern C — React Query (Audit Logs module only)

```
page.tsx (Server Component)
  └── serverFetch() → passes initialData as prop
AuditLogContainer ('use client')
  └── wraps its own <QueryClientProvider client={getAuditLogQueryClient()}>
        └── useAuditLogs() — React Query hook
              └── staleTime: 30s, refetchInterval: 30s, placeholderData: prev => prev
              └── seeded with initialData on first render
```

React Query is **not global**. There is no app-level `QueryClientProvider`. Each module that uses React Query creates its own module-scoped singleton via a factory function.

### Server Actions (Mutations — all modules)

All writes go through Server Actions in `src/server/actions/`:

- File starts with `'use server'`
- Uses `serverFetch()` — never axios
- Returns `ActionResult<T>` — never throws to client
- Calls `updateTag(CACHE_TAGS.*)` after every mutation (single argument — no second arg)

### Client-Side Reads

- `axiosInstance` from `src/libs/axios.ts`
- Automatically attaches Bearer token via request interceptor
- **No response interceptor** — errors are caught per-call with `try/catch`
- Used in service files (`src/services/*.ts`) and module `services/` directories

---

## 7. State Management

| Scope                           | Mechanism                            |
| ------------------------------- | ------------------------------------ |
| URL state (filters, pagination) | `useSearchParams` + `router.replace` |
| Component state                 | `useState` / `useReducer`            |
| Shared context (risk detail)    | `RiskDetailContext`                  |
| Global app state                | Redux Toolkit (`src/redux-store/`)   |
| Server cache                    | Next.js fetch cache + `CACHE_TAGS`   |
| Client-side lookup cache        | `sharedCacheUtils.ts` (5-min TTL)    |
| Risk dropdown cache             | `riskLookupCache.ts` (2-min TTL)     |
| Module data cache (audit logs)  | React Query (module-scoped)          |

### Redux Slices

| Slice                        | File                                      | Owns                                                                                                         |
| ---------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `user`                       | `redux-store/slices/userSlice.ts`         | Session data + permissions array (fetched once on login)                                                     |
| `notifications`              | `redux-store/slices/notification.ts`      | In-memory notification list, unread badge count, SignalR push state                                          |
| `incident`                   | `redux-store/slices/incident.ts`          | Current incident ID, loading/error flags ⚠️ also stores incident list (anti-pattern — see anti-patterns doc) |
| `auditLog`                   | `views/audit-logs/state/auditLogSlice.ts` | Selected modal ID, SignalR realtime queue, connection status — pure UI state                                 |
| `chat/calendar/kanban/email` | `redux-store/slices/`                     | Template app state — not EHSS business logic                                                                 |

**Redux rule:** Redux is for cross-component UI state and realtime queues only. It must never hold paginated list data or filter values. Those belong in React Query (list data) and the URL (filters).

### Typed Redux Hooks

Always use the typed wrappers from `src/libs/redux/hooks.ts`:

```ts
import { useAppDispatch, useAppSelector } from '@/libs/redux/hooks'

const dispatch = useAppDispatch()
const unreadCount = useAppSelector(s => s.notifications.unreadCount)
```

Never use raw `useDispatch` / `useSelector` — they lose type safety.

---

## 8. i18n System

- **Languages:** English (`en`) + Arabic (`ar`)
- **Default locale:** `ar`
- **Direction:** `en` → LTR, `ar` → RTL
- **Config:** `src/configs/i18n.ts`
- **Dictionary files:** `src/data/dictionaries/en.json` + `ar.json`
- **Loading:** Server-side, injected via `DictionaryContext`
- **Access:** `useDictionary()` hook → module-specific hooks (e.g. `useRiskTranslations()`)
- **Locale utilities:** `src/lib/locale.ts` — `normalizeLocale()`, `getLocaleFromParams()`
- **Language switch:** `LanguageDropdown` preserves full query string via `window.location.search`

---

## 9. Theme System

- **Base:** MUI v7 with Emotion
- **Config:** `src/configs/themeConfig.ts`
- **Provider:** `src/components/theme/index.tsx`
- **Modes:** `light`, `dark`, `system` (stored in cookie)
- **Skins:** `default`, `bordered`
- **Layouts:** `vertical`, `collapsed`, `horizontal`
- **RTL:** Handled by MUI `direction` prop + `stylis-plugin-rtl`
- **Custom colors:** `src/configs/primaryColorConfig.ts`
- **Settings persistence:** Cookie (`materio-mui-next-demo-1`)

---

## 10. API Layer

### Environment Variables

```env
API_URL=https://...              # Server-side only (preferred)
NEXT_PUBLIC_API_URL=https://...  # Client-side fallback
NEXTAUTH_SECRET=...
NEXTAUTH_URL=...
```

### Server-Side (`serverFetch`)

```ts
// src/server/fetchWithAuth.ts
serverFetch<T>(path: string, options?: FetchOptions): Promise<T>
buildQuery(params: Record<string, ...>): string
```

- Reads `API_URL` env var
- Attaches `Authorization: Bearer <token>` from `getServerSession()`
- Throws on non-2xx with structured error
- Returns `undefined` for 204 No Content
- Supports `next: { tags, revalidate }` for cache control

### Client-Side (`axiosInstance`)

```ts
// src/libs/axios.ts
import axiosInstance from '@/libs/axios'
axiosInstance.get('/Risk/paged?Page=1&PageSize=10')
```

- Base URL from `NEXT_PUBLIC_API_URL`
- **Request interceptor:** injects `Authorization: Bearer <token>` from session (works both server-side and client-side)
- **No response interceptor** — errors are caught per-call with `try/catch` in each service function
- No global 401 redirect handler

### Endpoint Registry

All API paths are registered in `src/configs/endpointPaths.ts` under `ENDPOINT_PATHS`. No magic strings in service files.

---

## 11. Shared Components (`src/components/ssmsComponents/`)

| Component            | Purpose                                                      |
| -------------------- | ------------------------------------------------------------ |
| `ConfirmDialog`      | Reusable MUI confirmation dialog — replaces `window.confirm` |
| `FileUploader`       | Drag-and-drop file upload with preview (image/pdf/excel/all) |
| `SignaturePadField`  | Signature canvas with clear button, dark mode aware          |
| `FormStepper`        | Multi-step form stepper wrapper                              |
| `FormWithTabs`       | Tabbed form layout                                           |
| `DepartmentPicker`   | Department autocomplete picker                               |
| `UserAutocomplete`   | User search autocomplete                                     |
| `UserPicker`         | User selection modal                                         |
| `UserSelect`         | Simple user select dropdown                                  |
| `MapPicker`          | Interactive map location picker (Leaflet)                    |
| `LeafletMap`         | Leaflet map display component                                |
| `LibraryPickerModal` | Document library picker modal                                |
| `PritableModal`      | Print-ready modal wrapper                                    |

### `ConfirmDialog` Usage

```tsx
import ConfirmDialog from '@/components/ssmsComponents/ConfirmDialog'
;<ConfirmDialog
  open={deleteDialogOpen}
  setOpen={setDeleteDialogOpen}
  onConfirm={handleDeleteConfirm}
  title={t?.table?.delete?.title ?? 'Delete Risk'}
  description={t?.table?.delete?.message ?? 'This action cannot be undone.'}
  btnColor='error'
/>
```

### `FileUploader` Usage

```tsx
import FileUploader from '@/components/ssmsComponents/FileUploader'
;<FileUploader
  label='Attachment'
  acceptType='pdf' // 'image' | 'pdf' | 'excel' | 'all'
  multiple={false}
  value={file}
  onChange={f => setFile(f)}
  error={errors.attachment?.message}
/>
```

### `SignaturePadField` Usage

```tsx
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
;<SignaturePadField label='Approver Signature' value={signature} onChange={val => setSignature(val)} />
```

---

## 12. Client-Side Lookup Cache

### `sharedCacheUtils.ts` — 5-minute in-memory cache

```ts
import {
  getUsersCached,
  getDepartmentsCached,
  getSitesCached,
  getActivitiesCached,
  prefetchAllLookupData,
  invalidateAllLookupCaches
} from '@/services/sharedCacheUtils'

// Fetch with 5-min TTL — deduplicates concurrent calls
const users = await getUsersCached()
const departments = await getDepartmentsCached()

// Prefetch all at once
const { users, departments, sites, activities } = await prefetchAllLookupData()
```

### `riskLookupCache.ts` — 2-minute risk dropdown cache

```ts
import { getRiskLookup, getRiskLookupMap, invalidateRiskLookupCache } from '@/services/riskLookupCache'

// Get flat list (for dropdowns)
const risks = await getRiskLookup()

// Get Map<id, RiskListItemDTO> (for O(1) enrichment)
const riskMap = await getRiskLookupMap()

// Invalidate after mutation
invalidateRiskLookupCache()
```

---

## 13. Pagination Utilities (`src/lib/pagination.ts`)

Single source of truth for all pagination logic. Never use inline math.

```ts
import {
  toUiPage, // 1-based URL → 0-based MUI
  toUrlPage, // 0-based MUI → 1-based URL
  parsePage, // searchParams → 1-based page number
  parsePageSize, // searchParams → page size
  buildPageParams, // build URL query string
  DEFAULT_PAGE, // 1
  DEFAULT_PAGE_SIZE // 10
} from '@/lib/pagination'
```

| Layer     | Format                     | Utility             |
| --------- | -------------------------- | ------------------- |
| URL       | 1-based (`page=1` omitted) | `toUrlPage(uiPage)` |
| MUI Table | 0-based                    | `toUiPage(urlPage)` |
| SSR query | 1-based                    | `parsePage(params)` |
| API call  | 1-based                    | `toUrlPage(page)`   |

---

## 14. Key Configuration Files

| File                                | Purpose                                       |
| ----------------------------------- | --------------------------------------------- |
| `next.config.ts`                    | Redirects, basePath                           |
| `src/configs/i18n.ts`               | Locale list, default locale, directions       |
| `src/configs/themeConfig.ts`        | Theme defaults (mode, layout, navbar, footer) |
| `src/configs/endpointPaths.ts`      | All API endpoint paths — no magic strings     |
| `src/configs/primaryColorConfig.ts` | Primary color options                         |
| `src/server/cacheTags.ts`           | All cache tag strings — no magic strings      |
| `src/lib/pagination.ts`             | All pagination utilities                      |
| `src/lib/locale.ts`                 | Locale normalization helpers                  |
| `src/libs/auth.ts`                  | NextAuth configuration                        |
| `src/libs/axios.ts`                 | Authenticated axios instance                  |

---

## 15. Environment Variables

```env
# API
API_URL=                        # Server-side API base URL (preferred)
NEXT_PUBLIC_API_URL=            # Client-side API base URL

# Auth
NEXTAUTH_SECRET=                # NextAuth JWT secret
NEXTAUTH_URL=                   # App base URL for NextAuth callbacks
NEXTAUTH_BASEPATH=              # Optional base path

# App
BASEPATH=                       # Optional Next.js basePath
```

---

## 16. Build & Dev Commands

```bash
npm run dev          # Development server (Turbopack)
npm run build        # Production build
npm run start        # Production server
npm run lint         # ESLint
npm run lint:fix     # ESLint with auto-fix
npm run format       # Prettier
npm run clean        # Remove .next
npm run clear        # Remove node_modules + .next
```

---

## 17. Code Quality

| Tool         | Config File         | Purpose                    |
| ------------ | ------------------- | -------------------------- |
| ESLint       | `.eslintrc.js`      | TypeScript + React linting |
| Prettier     | `.prettierrc.json`  | Code formatting            |
| Stylelint    | `.stylelintrc.json` | CSS/styled linting         |
| TypeScript   | `tsconfig.json`     | Type checking              |
| EditorConfig | `.editorconfig`     | Editor consistency         |

---

## 18. Path Aliases

Configured in `tsconfig.json`:

```ts
@/          → src/
@core/      → src/@core/
@menu/      → src/@menu/
@components → src/components/
@configs    → src/configs/
@layouts    → src/@layouts/
```

---

## 19. Form Handling

**React Hook Form and Valibot are installed but not used anywhere in the codebase.** All forms use plain `useState` + manual validation functions.

### Standard Form Pattern

```tsx
const [form, setForm] = useState(emptyForm)
const [errors, setErrors] = useState<Record<string, string>>({})
const [saving, setSaving] = useState(false)

const validate = () => {
  const e: Record<string, string> = {}
  if (!form.code.trim()) e.code = 'Code is required'
  setErrors(e)
  return Object.keys(e).length === 0
}

const handleSubmit = async () => {
  if (!validate()) return
  setSaving(true)
  try {
    const result = await createEntityAction(form)
    if (result.success) {
      onSuccess()
      onClose()
    } else setErrors({ submit: result.error ?? 'Save failed' })
  } finally {
    setSaving(false)
  }
}
```

Complex multi-step forms extract state into a dedicated hook (e.g. `useRiskForm.ts`) that returns `{ formData, handleInputChange, getFinalData, resetForm }`.

**Do not introduce React Hook Form or Valibot** for new modules — consistency with the existing pattern is more important.

---

## 20. Real-Time (SignalR)

Two SignalR integrations exist in the codebase:

### Notifications — Global Connection

- `NotificationInitializer` mounts once in `Providers.tsx` (root layout)
- `useNotificationsRealtime` hook manages the `HubConnection` lifecycle
- Uses `LongPolling` transport
- `withAutomaticReconnect` with exponential backoff (0s → 2s → 10s → 30s)
- `accessTokenFactory` reads from a `tokenRef` — safe for token rotation
- `seenIdsRef` Set deduplicates messages on reconnect
- Dispatches to `notificationSlice` on incoming events
- UX layer (sound + toast) injected via callback — keeps hook decoupled from router/locale

### Audit Logs — Module-Scoped Connection

- `useAuditLogRealtime` called inside `AuditLogContainer`
- Starts on mount, stops on unmount — zero global side effects
- Dispatches to `auditLogSlice` (realtime queue) + invalidates React Query cache

### SignalR Rules

- Components never call `connection.start()` or `connection.stop()` directly
- Always check `connection.state === HubConnectionState.Disconnected` before calling `start()`
- Always use `accessTokenFactory` — never embed token in the hub URL
- Wrap `stop()` in try/catch
- Use `seenIdsRef` Set for deduplication on reconnect

---

## 21. React Query (Audit Logs Module Only)

React Query is **not global**. It is used exclusively in the Audit Logs module with a module-scoped `QueryClientProvider`.

### Module Structure

```
src/views/audit-logs/
├── lib/
│   ├── queryClient.ts   ← singleton factory: getAuditLogQueryClient()
│   ├── queryKeys.ts     ← canonical key factory: auditLogKeys.*
│   └── params.ts        ← buildAuditLogQueryParams() — shared by SSR + client
├── hooks/
│   ├── useAuditLogs.ts  ← useQuery with staleTime: 30s, refetchInterval: 30s
│   └── useAuditLogStats.ts
└── containers/
    └── AuditLogContainer.tsx  ← wraps <QueryClientProvider client={getAuditLogQueryClient()}>
```

### QueryClient Config

```ts
new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      retry: 1
    }
  }
})
```

### Key Rules

- QueryClient is a **module-scoped singleton** — never created inside a component
- All query keys come from `auditLogKeys.*` — no inline string arrays
- SSR and client use the **same** `buildAuditLogQueryParams()` function
- Stats queries use a **separate key hierarchy** from list queries — never nested under list keys
- `placeholderData: prev => prev` — keeps previous page visible during pagination transitions

For the full pattern, see `docs/engineering-golden-rules.md` §4.
