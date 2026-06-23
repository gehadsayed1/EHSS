# EHSS Documentation

> This folder is gitignored — documentation is for development reference only.

---

## Documentation Index

### Application-Wide

| File                        | Contents                                                                                                                                      |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **application-overview.md** | High-level app overview — modules, stack, auth, i18n, data fetching, shared components                                                        |
| **system-architecture.md**  | Full infrastructure — tech stack, folder structure, routing, providers, state management, API layer, shared components, environment variables |
| **design-system.md**        | Complete UI standard — dashboards, forms, tables, modals, buttons, RTL, color palette, typography                                             |
| **enhanced-menu-search.md** | Bilingual menu search system — architecture, testing, Arabic normalization                                                                    |

### Module-Specific

| Folder                        | Contents                                                                      |
| ----------------------------- | ----------------------------------------------------------------------------- |
| **risk-management/**          | Full Risk Management module documentation (12 files)                          |
| **lookups/**                  | Lookups module — activities, regions, cities CRUD                             |
| **notifications/**            | Real-time notifications — SignalR, Redux slice, React Query, admin composer, preferences (2 files: implementation reference + user guide) |
| **audit-logs/**               | Audit Logs module — React Query + SignalR + Redux reference implementation    |
| **incidents/**                | Incidents module API and lifecycle reference                                  |
| **accident-rate-calculator/** | Accident Rate Calculator widget — architecture, UX flow, API, severity system |

---

## Quick Start

**New to the project?** Read in this order:

1. `application-overview.md` — understand what the app does
2. `system-architecture.md` — understand how it's built
3. `design-system.md` — understand the UI standards
4. `engineering-golden-rules.md` — understand what's forbidden and why
5. `risk-management/00-overview.md` — dive into the reference module

**Building a new module?** Use the golden prompts:

- `risk-management/12-golden-prompts.md` — copy-paste prompts to scaffold any new module
- `risk-management/01-ssr-architecture.md` — SSR + CSR hybrid pattern
- `risk-management/02-listing-tables.md` — table architecture
- `risk-management/03-forms-crud.md` — forms and Server Actions
- `risk-management/10-anti-patterns.md` — what NOT to do

**Key facts to know before writing any code:**

- React Hook Form and Valibot are installed but **not used** — all forms use `useState` + manual validation
- TanStack Table is installed but **not used** — all tables use MUI `Table` directly
- React Query is installed but **only used in Audit Logs** — there is no global `QueryClientProvider`
- SignalR has two patterns: global (Notifications) and module-scoped (Audit Logs)
- Redux is for UI state only — never list data or filters

---

## Risk Management Module Docs

| File                          | Contents                                                                |
| ----------------------------- | ----------------------------------------------------------------------- |
| `00-overview.md`              | Module map, folder structure, sub-modules, doc index                    |
| `01-ssr-architecture.md`      | SSR page pattern, server queries, CSR fallback, hydration guard         |
| `02-listing-tables.md`        | Container/presentational split, URL state, pagination, table design     |
| `03-forms-crud.md`            | Server Action pattern, wizard flow, edit/delete/status flows            |
| `04-filters.md`               | URL filter init, sync effect, locale preservation                       |
| `05-ui-design.md`             | Border radius, fieldSx, section headers, modal structure, RTL           |
| `06-translations.md`          | Hook usage, namespace structure, enum labels, adding new keys           |
| `07-dto-types.md`             | Full DTO definitions, all enums, JSA types, lookup types                |
| `08-cache-tags.md`            | Full registry, invalidation matrix, usage patterns                      |
| `09-jsas.md`                  | JSA architecture, data model, mapping layer, approval flow              |
| `09b-jsas-user-guide.md`      | User-facing JSA guide (workflow, fields, risk score reference)          |
| `10-anti-patterns.md`         | 15 forbidden patterns with correct alternatives                         |
| `11-localization-patterns.md` | LocaleProvider setup, enum labels, lookup map pattern, bilingual fields |
| `12-golden-prompts.md`        | **Copy-paste prompts to scaffold any new module**                       |

---

## Keeping Docs Updated

When making architectural changes:

1. Update the relevant doc file(s)
2. If adding a new pattern, add it to the appropriate doc
3. If deprecating a pattern, add it to `10-anti-patterns.md`
4. If adding a new module, add a golden prompt variant to `12-golden-prompts.md`

---

## What's NOT Here

- User manuals (those go in a separate user docs system)
- API endpoint documentation (that's the backend's responsibility)
- Deployment guides (those go in DevOps docs)
- Meeting notes, decisions, or project management docs

This is **developer reference documentation only** — architecture, patterns, standards, and how-tos.
