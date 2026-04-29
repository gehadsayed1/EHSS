# EHSS — System Architecture & Infrastructure

> Stack: Next.js 16, React 19, MUI v7, TypeScript 5, .NET backend  
> Base template: Materio MUI Next.js Admin Template v6.0.2

---

## 1. Tech Stack

| Layer             | Technology                     | Version     |
| ----------------- | ------------------------------ | ----------- |
| Framework         | Next.js (App Router)           | 16.1.1      |
| UI Library        | React                          | 19.2.1      |
| Component Library | MUI (Material UI)              | 7.3.6       |
| Language          | TypeScript                     | 5.9.3       |
| Styling           | Emotion + Tailwind CSS         | 4.x         |
| Auth              | NextAuth.js                    | 4.24.13     |
| HTTP Client       | Axios                          | 1.5.x       |
| Forms             | React Hook Form                | 7.68.0      |
| State (global)    | Redux Toolkit                  | 2.11.x      |
| ORM               | Prisma                         | 6.19.x      |
| Icons             | Remix Icon (`ri-*`)            | via CSS     |
| Maps              | Leaflet + React Leaflet        | 1.9.x       |
| Signatures        | react-signature-canvas         | 1.1.x       |
| File Upload       | react-dropzone                 | 14.3.x      |
| Notifications     | SignalR (`@microsoft/signalr`) | 10.x        |
| PDF/Export        | jsPDF + html2canvas            | 4.x / 1.4.x |
| Rich Text         | TipTap                         | 3.x         |
| Charts            | ApexCharts (legacy) + Recharts | —           |
| Tables            | TanStack Table                 | 8.21.x      |
| Date Picker       | react-datepicker               | 8.9.x       |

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
│   ├── views/                      ← Page-level view components
│   │   ├── smss/                   ← EHSS module views
│   │   │   └── module6/            ← Risk Management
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
│   ├── hooks/                      ← Custom React hooks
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
│   │   ├── endpointPaths.ts        ← API endpoint registry
│   │   └── primaryColorConfig.ts   ← Primary color options
│   │
│   ├── data/
│   │   ├── dictionaries/           ← en.json + ar.json translations
│   │   └── navigation/             ← Menu data (vertical + horizontal)
│   │
│   ├── libs/                       ← Third-party integrations
│   │   ├── axios.ts                ← Authenticated axios instance
│   │   ├── auth.ts                 ← NextAuth options
│   │   └── styles/                 ← Global style overrides
│   │
│   ├── utils/                      ← Utility functions
│   │   ├── riskCalculation.ts      ← Risk score calculation
│   │   ├── riskLifecycle.ts        ← Risk status resolution
│   │   └── i18n.ts                 ← i18n URL helpers
│   │
│   └── redux-store/                ← Redux store setup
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
                    └── ReduxProvider ← Redux store + session
                          └── {children}
                    └── AppReactToastify ← Toast notifications
```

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

#### Pattern A — SSR + CSR Hybrid (Risk Management, newer modules)

```
page.tsx (Server Component)
  └── serverFetch() via src/server/queries/*.ts
        ↓ tagged with CACHE_TAGS.*
        ↓ passes initialData + lookup props to client component
Client Component
  └── seeds state from SSR props
  └── hasHydratedRef skips first fetch
  └── subsequent interactions → axios (CSR reads)
  └── mutations → Server Actions only
```

#### Pattern B — CSR Only (older modules)

```
page.tsx (thin shell)
  └── renders 'use client' view component
        └── useEffect on mount → axios → API
```

### Server Actions (Mutations — all modules)

All writes go through Server Actions in `src/server/actions/`:

- File starts with `'use server'`
- Uses `serverFetch()` — never axios
- Returns `ActionResult<T>` — never throws to client
- Calls `updateTag(CACHE_TAGS.*)` after every mutation

### Client-Side Reads

- `axiosInstance` from `src/libs/axios.ts`
- Automatically attaches Bearer token via interceptor
- Used in service files (`src/services/*.ts`)
- Used in CSR fallback patterns inside client components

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
- Request interceptor: injects `Authorization: Bearer <token>` from session
- Response interceptor: handles 401 → redirect to login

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
