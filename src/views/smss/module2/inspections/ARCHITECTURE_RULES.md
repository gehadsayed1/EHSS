# INSPECTION MODULE ARCHITECTURE FIREWALL RULES

## 🚨 ENFORCED BY STRUCTURE - NOT DISCIPLINE

These rules are enforced by TypeScript, file structure, and service boundaries.

---

## 🏗️ DOMAIN LAYER (Container)
**Components:** `InspectionsListTable`, `InspectionDetailsContainer`

### ✅ ALLOWED:
- Fetch list data via `inspection-list.service.ts`
- Orchestrate refresh via `useInspectionListRefresh()` hook
- Own filters + pagination state
- Control all domain state decisions

### 🚫 FORBIDDEN:
- Import from `inspection-form.service.ts`
- Import from `inspection-details.service.ts`
- Direct service calls outside designated service
- Global refresh key usage
- Cross-layer state sharing

---

## 🎯 FEATURE LAYER (Forms + Details)
**Components:** `InspectionForm`, `InspectionDetails`, `SafetyManager`, `InspectionPerform`

### ✅ ALLOWED:
- Local API calls via designated services only
- Local UI state management
- Event emission via strict contracts
- Form validation and submission

### 🚫 FORBIDDEN:
- Import from `inspection-list.service.ts`
- Trigger list refresh directly
- Access container state
- Multi-responsibility event handlers
- Service orchestration across domains

---

## 🎨 PRESENTATION LAYER (Table + Filters)
**Components:** `InspectionTable`, `InspectionTableFilters`

### ✅ ALLOWED:
- Pure rendering of props
- Callback-only communication
- Local UI state (show/hide, focus)
- Debounced input via stable hooks

### 🚫 FORBIDDEN:
- ANY API calls
- ANY side effects
- State ownership beyond UI
- Service imports
- Event handler behavior

---

## 🔗 SERVICE LAYER BOUNDARIES

### `inspection-list.service.ts`
- **ONLY** usable by domain layer containers
- **FORBIDDEN** in forms, details, presentation

### `inspection-form.service.ts`
- **ONLY** usable by form components
- **FORBIDDEN** in containers, details, presentation

### `inspection-details.service.ts`
- **ONLY** usable by details components
- **FORBIDDEN** in containers, forms, presentation

---

## 📡 EVENT CONTRACT ENFORCEMENT

### Strict Event Types:
```typescript
// ✅ ALLOWED - Signal only
onSuccess?: () => void
onError?: (error: Error) => void

// ❌ FORBIDDEN - Behavior patterns
onSuccess?: () => Promise<void>     // ❌ Async
onSuccess?: (data: any) => void     // ❌ Data passing
onSuccess?: () => { refresh: boolean } // ❌ Return values
```

### Event Handler Rules:
- **MUST** be pure functions
- **MUST NOT** trigger fetch logic
- **MUST NOT** mutate external state
- **MUST NOT** assume container behavior

---

## 🔄 REFRESH PATTERNS

### ✅ ALLOWED:
```typescript
// Container-controlled refresh
const { refreshTrigger, triggerRefresh } = useInspectionListRefresh()

// Event emission only
const handleSuccess = () => {
  triggerRefresh() // Container decides
}
```

### 🚫 FORBIDDEN:
```typescript
// ❌ Direct refresh key manipulation
setRefreshKey(prev => prev + 1)

// ❌ Global refresh state
const [globalRefreshKey, setGlobalRefreshKey] = useState(0)

// ❌ Indirect refresh chains
onSuccess(() => {
  fetchInspections() // ❌ Behavior in event
})
```

---

## 🎯 EFFECT STABILITY RULES

### ✅ ALLOWED:
- Stable dependencies via `useStableEffect`
- Debounced effects via `useDebouncedEffect`
- Proper cleanup functions
- Abort controllers for fetch operations

### 🚫 FORBIDDEN:
- Unstable object dependencies
- Inline object recreation in deps
- Cascading fetch triggers
- Race conditions without guards

---

## 🔒 ARCHITECTURE VIOLATION DETECTION

### Automatic Prevention:
- **TypeScript**: Service import restrictions
- **File Structure**: Physical separation by domain
- **Event Contracts**: Type enforcement
- **Hook Encapsulation**: Pattern restriction

### Runtime Validation:
- Event contract type checking
- Service boundary validation
- Refresh pattern enforcement

---

## 🚨 BREAKING CHANGES NOTICE

Any violation of these rules will:
1. **Fail TypeScript compilation**
2. **Trigger linting errors**
3. **Be blocked by code review**
4. **Cause runtime validation failures**

---

## 🎯 FINAL GUARANTEE

This architecture ensures:
- **No hidden coupling paths possible**
- **No accidental monolith regression possible**
- **No misuse of refresh patterns possible**
- **No service-layer cross contamination possible**

**The system remains correct even when modified incorrectly.**
