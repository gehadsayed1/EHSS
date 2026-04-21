# 🏛 Gold Standard Risk Management Architecture (v1.0)

## 🎯 Purpose

This document defines the **single allowed architecture standard** for ALL Risk Management modules.

Before making ANY change to the Risk Management module, validate it against every rule in this document. Refactor instead of bypassing. Reject any implementation that violates it.

---

## 1. 🧭 GLOBAL STATE PRINCIPLE

**🔴 RULE: URL IS THE ONLY SOURCE OF TRUTH**

All UI state MUST come from the URL:

- `page`
- `pageSize`
- `filters`
- `search`
- `sorting`

**❌ FORBIDDEN**

- Local default state not derived from URL
- Resetting state on locale switch
- Independent component state for filters
- Duplicated state sources

---

## 2. 🔢 PAGINATION STANDARD

### Format Rule

| Layer          | Format             |
| -------------- | ------------------ |
| URL            | 1-based (`page=1`) |
| UI (MUI/Table) | 0-based            |
| SSR            | 1-based            |

### Required Utilities

MUST use ONLY from `src/lib/pagination.ts`:

```ts
toUiPage(urlPage)
toUrlPage(uiPage)
parsePage(searchParams)
parsePageSize(searchParams)
DEFAULT_PAGE_SIZE
```

**❌ FORBIDDEN**

- `page + 1`
- `page - 1`
- `Math.max(...)`
- Any inline pagination logic anywhere

### Required Behavior

- Page 1 → URL clean (no `page` param)
- Page 2 → `page=2`
- UI always derives from URL

---

## 3. 🌍 LOCALE SWITCHING RULES

Locale change MUST preserve full URL state: `page`, `pageSize`, `search`, `filters`.

**❌ FORBIDDEN**

- Dropping query params
- Rebuilding path without search string

**✅ REQUIRED**

- `LanguageDropdown` uses `window.location.search` to preserve full query string
- Result: `/en/risk-listing?page=2&pageSize=25&status=open`

---

## 4. 📊 LISTING ARCHITECTURE (SSR + CSR HYBRID)

### SSR Rule

Every listing `page.tsx` MUST:

- `await searchParams`
- Use `parsePage(params)` and `parsePageSize(params)`
- Pass all filter params into the server query

**❌ FORBIDDEN SSR PATTERNS**

```ts
Page: 1, PageSize: 10  // hardcoded — never allowed
```

**✅ REQUIRED SSR PATTERN**

```ts
Page: parsePage(params),
PageSize: parsePageSize(params),
```

### CSR Table Rule

All tables MUST:

- Initialize `page` with `toUiPage(parsePage(Object.fromEntries(searchParams)))`
- Initialize `pageSize` with `parsePageSize(Object.fromEntries(searchParams))`
- Initialize all filters from `searchParams` in `useState` lazy initializer
- Use `hasHydratedRef` guard to skip first fetch when `initialData` is provided
- Write `toUrlPage(page)` to URL in sync effect
- Compare `pageSize !== DEFAULT_PAGE_SIZE` (never `!== 10`)

---

## 5. 🔄 DATA FETCHING ARCHITECTURE

### Two Valid Layers Only

**1. SSR Layer (Server Queries)**

- MUST use `serverFetch`
- MUST include cache tags: `next: { tags: [CACHE_TAGS.*] }`
- Lives in `src/server/queries/`

**2. Mutation Layer (Server Actions)**

- MUST use Server Actions only (`'use server'`)
- MUST call `revalidateTag(CACHE_TAGS.xxx)` — single argument, no second arg
- Lives in `src/server/actions/`
- NO axios in UI

**❌ FORBIDDEN**

- `axios` inside React components for mutations
- Duplicate fetch logic across components
- Uncontrolled fan-out requests without cache

---

## 6. 🧩 FILTER ARCHITECTURE

Filters MUST:

- Be stored in URL
- Be initialized from URL in `useState` lazy initializer
- Be synchronized to URL on every change

**❌ FORBIDDEN**

- Internal filter state without URL sync
- Filter reset on language switch

---

## 7. 🧠 FORM ARCHITECTURE RULES

Forms MUST follow DTO separation:

| Context           | DTO                             |
| ----------------- | ------------------------------- |
| Create/Edit Forms | `*DataType` (full detail)       |
| List/Table rows   | `*ListItemDTO` (minimal fields) |

**❌ FORBIDDEN**

- Using full detail DTO in tables
- Sending list DTO to edit forms without fetching full detail first

---

## 8. 📦 DTO RULES

| Type              | Purpose                         |
| ----------------- | ------------------------------- |
| `RiskListItemDTO` | Tables, lists, dropdowns        |
| `RiskDataType`    | Forms, detail pages, edit views |

**❌ FORBIDDEN**

- Single DTO for everything
- Embedding heavy nested arrays (`assessments[]`, `controlMeasures[]`, `reviews[]`) in list responses

---

## 9. ⚡ HYDRATION RULES

- SSR must match initial UI state exactly
- No post-mount resets
- No dual initialization logic

**Required pattern:**

```ts
const hasHydratedRef = useRef(!!initialData)

useEffect(() => {
  if (hasHydratedRef.current) {
    hasHydratedRef.current = false
    return
  }
  fetchData()
}, [page, pageSize, ...filters])
```

---

## 10. 🚫 STRICT ANTI-PATTERNS

These are NOT allowed under any circumstance:

- Inline pagination math (`page + 1`, `page - 1`, `Math.max(...)`)
- Duplicate fetch logic across components
- Non-URL state persistence for listings
- SSR defaults overriding URL (`Page: 1` hardcoded)
- `axios` in UI layer for mutations
- Uncontrolled query duplication (fan-out without cache)
- `revalidateTag(tag, 'no-store')` — second argument is invalid

---

## 11. 🧪 ACCEPTANCE CHECKLIST (EVERY MODULE)

A module is **VALID ONLY IF**:

- [ ] URL fully controls state
- [ ] SSR matches URL exactly
- [ ] Pagination survives refresh + locale switch
- [ ] Filters persist in URL
- [ ] No duplicate fetch logic exists
- [ ] DTO separation respected
- [ ] No inline pagination math
- [ ] No axios in UI for mutations
- [ ] All `revalidateTag` calls use single argument
- [ ] All SSR queries have `next: { tags: [...] }`

---

## 12. 🏁 GOLDEN RULE

> **If it is not in the URL, it does not exist.**

---

## 📁 Key Files Reference

| File                                                | Purpose                                            |
| --------------------------------------------------- | -------------------------------------------------- |
| `src/lib/pagination.ts`                             | All pagination utilities — single source of truth  |
| `src/server/cacheTags.ts`                           | All cache tag strings — no magic strings elsewhere |
| `src/server/fetchWithAuth.ts`                       | Authenticated server-side fetch wrapper            |
| `src/server/queries/*.ts`                           | SSR data queries with `next.tags`                  |
| `src/server/actions/*.ts`                           | Server Actions for all mutations                   |
| `src/services/riskLookupCache.ts`                   | Shared risk dropdown cache                         |
| `src/components/layout/shared/LanguageDropdown.tsx` | Locale switch with query string preservation       |
