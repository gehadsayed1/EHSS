# Confined Space Permit Module — User Guide

## Overview

The Confined Space module manages permits for entry into confined spaces (tanks, vessels, pits, etc.) with a full lifecycle from creation to closure. Each permit tracks hazards, entry conditions, PPE, safety requirements, workers, gas readings, and digital signatures.

## Status Lifecycle

```
Draft (0) → PendingApproval (1) → Approved (2) → InProgress (3) → Completed (4) → Closed (5)
```

| Status | Description |
|--------|-------------|
| **Draft** | Permit created, not yet ready for review |
| **PendingApproval** | All conditions/PPE/safety items met — awaiting safety supervisor signature |
| **Approved** | Safety supervisor signed — ready to start work |
| **InProgress** | Work has commenced |
| **Completed** | Work finished, awaiting closure |
| **Closed** | Permit fully closed |

**Auto-transition:** When all entry conditions, PPE items, and safety requirements are marked as met (`isMet = true`), the permit auto-transitions from Draft → PendingApproval on next update.

## Permit Detail Tabs

### 1. Overview Tab
- **Permit info**: Number, template name, location (EN/AR), boundaries, schedule
- **Supervisors**: Safety supervisor and assigned personnel
- **Hazards**: List of identified hazards with severity, source, and control measures
- **Entry Conditions**: Predefined conditions with `Met` toggles — click to toggle and persist to backend
- **PPE**: Required PPE items with `Met` checkboxes — click to toggle (persisted to backend)
- **Safety Requirements**: Requirements with `Met` checkboxes — click to toggle (persisted to backend)
- **Workers**: Summary counts (total / acknowledged / completed)

> **Note:** Toggling any condition, PPE, or requirement checkbox immediately saves to the backend. When all items are met, the status auto-transitions to PendingApproval.

### 2. Workers Tab
Shows each assigned worker with their acknowledgment and completion status.
- Workers can acknowledge the permit
- Workers can mark completion
- Each action requires a digital signature

### 3. Gas Readings Tab
Record and view atmospheric readings:
- Oxygen level (19.5%–23% safe range)
- Flammable gas (%LEL)
- Carbon monoxide (ppm)
- Hydrogen sulfide (ppm)
- Notes

### 4. Timeline Tab
Displays a chronological history of all actions on the permit:

```
[Permit Created] ─────────────────────────────────────
  Permit #CS-2024-001 created by John Doe
  Jun 4, 2026, 10:30:00 AM

[Safety Supervisor Signed] ───────────────────────────
  Safety supervisor signed the permit
  Jun 4, 2026, 10:45:00 AM
  ┌─ Signature ─────────────────────────────┐
  │  ✍️  [signature image — max 56px tall]    │
  └──────────────────────────────────────────┘

[Work Started] ─────────────────────────────
  Work has commenced
  Jun 4, 2026, 11:00:00 AM
  ┌─ Signature ─────────────────────────────┐
  │  ✍️  [signature image]                    │
  └──────────────────────────────────────────┘

[Work Completed] ───────────────────────────
  Work has been completed
  Jun 4, 2026, 3:30:00 PM
  ┌─ Signature ─────────────────────────────┐
  │  ✍️  [signature image]                    │
  └──────────────────────────────────────────┘

[Permit Closed] ────────────────────────────
  Permit closed
  Jun 4, 2026, 4:00:00 PM
  ┌─ Signature ─────────────────────────────┐
  │  ✍️  [signature image]                    │
  └──────────────────────────────────────────┘
```

Each signature is displayed as a **scanned image** (white background, bordered, max 56px height, with `object-fit: contain` to ensure the entire signature is visible).

## Workflow Actions

The workflow action bar shows available actions based on the current status:

| Current Status | Available Action | Resulting Status |
|----------------|-----------------|------------------|
| PendingApproval | **Sign as Safety Supervisor** | Approved |
| Approved | **Start Work** | InProgress |
| InProgress | **Complete Work** | Completed |
| Completed | **Close Permit** | Closed |

Each action requires:
1. Clicking the action button
2. Drawing a digital signature in the signature pad dialog
3. Confirming — the action is sent to the backend

## Editing a Permit

Click the **Edit** button (pencil icon) on the detail page to modify:
- Location (EN/AR)
- Boundaries (EN/AR)
- Schedule (start/end datetime)
- Supervisor / Safety Supervisor
- Assigned workers
- Hazards (add/remove/edit)
- Entry conditions (add from predefined list or custom)
- Required PPE (select from predefined list)

The edit dialog sends both legacy (`string[]`) and new (`PpeItemDto[]`/`SafetyRequirementItemDto[]`) formats for backward compatibility. All new item records start with `isMet: false`.

## Key Features Summary

| Feature | How it Works |
|---------|-------------|
| **PPE/Safety isMet** | Toggles in Overview tab persist immediately to backend |
| **Auto Status Transition** | When all items are met, Draft → PendingApproval happens server-side |
| **Signatures in Timeline** | Every sign action shows the captured signature image in the timeline |
| **Signature Caching** | Locally cached so signatures survive page refresh |
| **Gas Readings** | Record O₂, LEL, CO, H₂S levels per permit |
| **Worker Workflow** | Each worker acknowledges and completes with their own signature |
| **Backward Compat** | Both old `string[]` and new object formats are sent to the API |
