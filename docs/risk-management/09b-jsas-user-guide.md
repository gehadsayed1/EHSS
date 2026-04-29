# JSAS Module — User Guide

Job Safety Analysis System (JSAS) lets you document the safety analysis for a task by breaking it into steps, identifying hazards per step, and recording the controls in place. Each step gets a risk score so you can see at a glance where the highest exposure is.

---

## Workflow overview

```
Create (Draft) → Approve → Expire
```

A JSA starts as a **Draft**. Once reviewed it is **Approved** (requires a signature). An approved JSA can be marked **Expired** when it is no longer valid.

---

## Creating a JSA

1. Go to **Risk Management → Job Safety Analysis**.
2. Click **Create JSA**.
3. Fill in the header fields:

| Field                 | Required | Notes                        |
| --------------------- | -------- | ---------------------------- |
| Title (EN)            | ✅       | Short task name in English   |
| Title (AR)            | —        | Arabic equivalent            |
| Description (EN / AR) | —        | Longer context               |
| Activity (EN / AR)    | —        | Type of work being performed |
| Location              | —        | Where the task takes place   |
| Department ID         | —        | The owning department        |
| Expiry Date           | —        | Leave blank if open-ended    |

4. Add at least one **Step** (see below).
5. Click **Create JSA**. The record is saved as Draft.

---

## Steps

Each step represents one discrete action in the task. For every step you must provide:

| Field       | Description                                                    |
| ----------- | -------------------------------------------------------------- |
| Description | What is being done in this step                                |
| Hazards     | Free-text description of the hazard(s) present                 |
| Controls    | Free-text description of the control measure(s) in place       |
| Likelihood  | How likely the hazard is to cause harm (Rare → Almost Certain) |
| Severity    | How serious the harm would be (Notable → Disastrous)           |

The **Risk Level** chip is calculated automatically:

```
Risk Score = (Likelihood + 1) × (Severity + 1)   →   range 1 – 36

Score  1 –  4  →  Low     🟢
Score  5 – 12  →  Medium  🟡
Score 13 – 24  →  High    🟠
Score 25 – 36  →  Very High 🔴
```

You can add as many steps as needed. Use the **Remove** button (bin icon) to delete a step.

---

## Risk Summary panel

When you open a JSA detail page you will see a summary bar above the steps table:

- **Total Steps** — number of steps in this JSA
- **Total Hazards** — steps that have a hazard description
- **Total Controls** — steps that have a control description
- **Avg Risk Score** — average score across all steps
- **Overall Risk** — the highest risk level found across all steps

This is computed in the browser at runtime and is not stored in the database.

---

## Approving a JSA

Only a **Draft** JSA can be approved.

1. Open the JSA detail page.
2. Click **Approve**.
3. Optionally set an **Expiry Date**.
4. Draw your **Signature** in the canvas.
5. Click **Approve** to confirm.

The JSA status changes to **Approved** and the approver name + date are recorded.

---

## Marking a JSA as Expired

Only an **Approved** JSA can be expired.

1. Open the JSA detail page.
2. Click **Mark Expired**.
3. Confirm the prompt.

Use this when the task conditions have changed and the analysis needs to be redone.

---

## Editing a JSA

Only **Draft** JSAs can be edited.

1. Open the JSA detail page.
2. Click **Edit**.
3. Make your changes in the dialog.
4. Click **Update JSA**.

---

## Likelihood & Severity reference

### Likelihood

| Value | Label          | Score |
| ----- | -------------- | ----- |
| 0     | Rare           | 1     |
| 1     | Unlikely       | 2     |
| 2     | Possible       | 3     |
| 3     | Likely         | 4     |
| 4     | Very Likely    | 5     |
| 5     | Almost Certain | 6     |

### Severity

| Value | Label        | Score |
| ----- | ------------ | ----- |
| 0     | Notable      | 1     |
| 1     | Minor        | 2     |
| 2     | Serious      | 3     |
| 3     | Major        | 4     |
| 4     | Catastrophic | 5     |
| 5     | Disastrous   | 6     |

---

## For developers

### Key files

| File                          | Purpose                                                               |
| ----------------------------- | --------------------------------------------------------------------- |
| `src/types/jsa/index.ts`      | Internal domain model (`JSAAggregate`, `JSAStep`, `JSARiskSummary`)   |
| `src/services/jsaService.ts`  | API wire types + all HTTP calls                                       |
| `src/services/jsaMapper.ts`   | Mapping between wire types and domain model; runtime risk computation |
| `src/views/smss/module6/jsa/` | All UI components                                                     |

### Fetching data

```ts
// Raw API response (wire type) — use for forms and direct API work
import { getJSAById } from '@/services/jsaService'
const wire = await getJSAById(id)

// Typed domain aggregate — use when you need domain semantics
import { getJSADomain } from '@/services/jsaService'
const domain = await getJSADomain(id)

// Runtime risk summary only — no extra API call if you already have the domain object
import { computeJSARiskSummary } from '@/services/jsaMapper'
const summary = computeJSARiskSummary(domain)
// summary.totalHazards, summary.overallRiskLevel, summary.stepSummaries …
```

### Mapping manually

```ts
import { mapJSAResponseToDomain, mapDomainToCreatePayload } from '@/services/jsaMapper'

// wire → domain
const domain = mapJSAResponseToDomain(wireResponse)

// domain → create payload (re-sequences steps automatically)
const payload = mapDomainToCreatePayload(domain)
```

### Hazard & control references

Hazards and controls inside a JSA are **references**, not master data. They are stored as free-text strings per step and wrapped in `JSAHazardReference` / `JSAControlReference` in the domain model. The source of truth for hazard master data is the **Hazards module** (`/api/Risk/hazards`).

When the backend evolves to support id-based hazard linking, only `JSAHazardReference` and the mapper need to change — no view code changes required.

### Adding a field (non-breaking)

1. Add the optional field to `JSAResponse` / `JSAStepResponse` in `jsaService.ts`.
2. Add the field to `JSAAggregate` / `JSAStep` in `types/jsa/index.ts`.
3. Map it in `jsaMapper.ts` (`mapJSAResponseToDomain` and `mapDomainToCreatePayload`).
4. Do **not** add mandatory fields to the create/update payloads without a backend change.
