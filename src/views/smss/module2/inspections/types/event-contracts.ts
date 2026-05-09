/**
 * INSPECTION MODULE EVENT CONTRACTS
 * 
 * STRICT EVENT DEFINITIONS - ENFORCED BY TYPESCRIPT
 * 
 * RULES:
 * - Events MUST be signals ONLY
 * - Events MUST NOT trigger fetch logic
 * - Events MUST NOT mutate state outside their scope
 * - Events MUST NOT assume container behavior
 */

// Base event contract - SIGNAL ONLY
export interface BaseEventContract {
  onSuccess?: () => void // SIGNAL ONLY - no behavior
  onError?: (error: Error) => void // SIGNAL ONLY - no behavior
}

// Form event contracts - PURE SIGNALS
export interface InspectionFormEvents extends BaseEventContract {
  // ✅ ALLOWED: Signal completion
  onSuccess?: () => void
  
  // ✅ ALLOWED: Signal error
  onError?: (error: Error) => void
  
  // ❌ FORBIDDEN: These patterns are not allowed
  // onSuccess?: () => Promise<void> // ❌ Async behavior
  // onSuccess?: (data: any) => void // ❌ Data passing
  // onSuccess?: () => { refresh: boolean } // ❌ Behavior assumption
}

// Details event contracts - PURE SIGNALS
export interface InspectionDetailsEvents extends BaseEventContract {
  // ✅ ALLOWED: Signal operation completion
  onOperationSuccess?: () => void
  
  // ✅ ALLOWED: Signal operation error
  onOperationError?: (error: Error) => void
}

// Safety Manager event contracts - PURE SIGNALS
export interface SafetyManagerEvents extends BaseEventContract {
  // ✅ ALLOWED: Signal approval/rejection completion
  onSuccess?: () => void
  
  // ❌ FORBIDDEN: These patterns are not allowed
  // onSuccess?: (inspectionId: string) => void // ❌ Parameter passing
  // onSuccess?: () => Promise<void> // ❌ Async behavior
}

// Inspection Perform event contracts - PURE SIGNALS
export interface InspectionPerformEvents extends BaseEventContract {
  // ✅ ALLOWED: Signal completion
  onSuccess?: () => void
  
  // ❌ FORBIDDEN: No data passing or behavior assumptions
}

/**
 * EVENT CONTRACT ENFORCEMENT RULES
 * 
 * These rules are enforced by TypeScript and code review:
 * 
 * 1. ALL events must extend BaseEventContract
 * 2. ALL onSuccess callbacks must be () => void
 * 3. NO async patterns in event callbacks
 * 4. NO parameter passing in event callbacks
 * 5. NO return values from event callbacks
 * 6. NO service calls inside event callbacks
 * 7. NO state mutations outside component scope
 */
