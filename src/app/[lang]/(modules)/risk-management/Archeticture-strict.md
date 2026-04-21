Risk Management Module — Architecture Enforcement Rules (Next.js App Router) 0. Core Principle (Non-Negotiable)

The system is SSR-first, server-driven, and domain-separated.

Any deviation from these rules requires explicit justification and migration planning.

1. Rendering Strategy Rules
   1.1 Default Rendering Mode
   All initial data loads MUST be Server Components (SSR or RSC)
   Client Components MUST NOT fetch initial page data
   1.2 Allowed Client-Side Fetching

Client-side fetching is ONLY allowed for:

User-triggered actions (filters, search, pagination refresh)
Optimistic UI updates
Mutations fallback handling (rare cases)

❌ NOT allowed:

useEffect-based initial data fetching
“fetch on mount” patterns
duplicate API calls already fetched on server 2. Data Fetching Rules
2.1 Server-only Data Fetching Layer

All server-side fetching MUST go through:

src/features/risk-management/server/queries/\*

Rules:

Must use native fetch
Must include proper caching strategy:
cache: 'no-store' for dynamic data
next: { revalidate: X } for semi-static data
Must NOT be imported into Client Components
2.2 Fetching Hierarchy Rule

Data must be fetched in this order:

layout.tsx (shared parent data)
page.tsx (page-specific data)
server/queries (actual fetch execution)

❌ Never fetch inside:

components/ui
components/layout
features/\* client components 3. Server Actions Rules (Mutations)
3.1 Mandatory Usage

All mutations MUST use Server Actions:

src/features/risk-management/server/actions/\*

Examples:

createRisk
updateRisk
deleteRisk
verifyControl
3.2 Mutation Rules

Every Server Action MUST:

Include 'use server'
Validate input (Zod or equivalent)
Call backend API via server fetch layer
Trigger cache invalidation:
revalidatePath() OR revalidateTag()

❌ Forbidden:

axios in client for mutations
direct API calls inside UI components
mutation logic inside Client Components 4. Component Architecture Rules
4.1 Component Types
A. Server Components (Route Layer)
page.tsx
layout.tsx

Responsibilities:

Fetch data
Pass props
No state
No event handlers
B. UI Components (Pure Presentational)

Location:

components/ui/

Rules:

No state
No fetching
No hooks (except pure UI hooks like memoization)
Fully reusable across modules
C. Feature Components (Client Logic)

Location:

features/risk-management/features/

Rules:

MUST include 'use client'
Handles UI state only
Receives data via props
Calls Server Actions for mutations

❌ Must NOT:

fetch initial data
directly call backend APIs 5. Data Flow Rules (Strict)
Correct Flow:
Server Component (page/layout)
↓
server/queries (fetch)
↓
props
↓
Client Feature Component
↓
Server Actions (mutations)
↓
revalidatePath → SSR refresh
Forbidden Flow:
Client Component → API fetch on mount ❌
UI → axios → backend directly ❌
Multiple components fetching same resource ❌ 6. Layout Data Rules
6.1 Shared Layout Data Rule

If data is shared across tabs/routes:

✔ Fetch ONCE in layout.tsx
✔ Pass via props to children

Examples:

risk detail
user list
departments

❌ Never re-fetch in child routes if already provided by layout

7. Routing Rules
   7.1 URL Structure

All module routes MUST follow:

/[lang]/risk-management/\*
7.2 Tab System Rule

Tabs MUST be real routes:

✔ /overview
✔ /controls
✔ /assessments
✔ /reviews

❌ Not allowed:

client-side tab switching for primary navigation state 8. Caching Rules
Data Type Strategy
Risk list no-store
Risk detail no-store
Controls no-store
Assessments no-store
Statistics revalidate (120s)
Departments revalidate (300s)
Users revalidate (120s)

Rule:

If data changes frequently → no-store
If data is reference/static → revalidate 9. Domain Layer Rules

Location:

features/risk-management/domain/

Rules:

MUST be framework-free
No React imports
No fetch/API logic
Only:
types
enums
pure functions
calculations 10. Type Safety Rules
All risk entities MUST use discriminated unions
No flat unstructured risk types allowed in final architecture
API boundary must map raw DTO → domain model once only 11. Anti-Patterns (Strictly Forbidden)

❌ useEffect(() => fetch(...))
❌ axios in Client Components for initial data
❌ duplicated API calls across tabs
❌ business logic inside UI components
❌ mixing fetch logic inside components/ui
❌ global state used as server cache substitute
❌ passing fetch functions through props

12. Migration Safety Rule

During refactoring:

✔ prefer duplication over premature abstraction
✔ migrate page-by-page, not system-wide
✔ keep old + new systems running temporarily if needed
✔ remove legacy only after SSR version is validated

13. Final Rule (Most Important)

If a decision violates SSR-first architecture, it must default to server-side execution unless explicitly justified.

End of Rules
