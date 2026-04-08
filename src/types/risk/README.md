# Risk Management Enums and Types

This directory contains comprehensive TypeScript definitions for the risk management module enums and related types.

## Structure

```
risk/
  index.ts          # Main export file
  enums.ts          # All enum definitions with helper functions
  risk.ts           # Core risk management interfaces
  utils.ts          # Utility functions for enum operations
  README.md         # This documentation
```

## Available Enums

### 1. LikelihoodLevel (LikelihoodLevel)
- **Values**: Rare (1), Unlikely (2), Possible (3), Likely (4), VeryLikely (5), AlmostCertain (6)
- **Functions**: `getArabicName()`, `getEnglishName()`, `getScore()`, `getAllLevels()`

### 2. SeverityLevel (SeverityLevel)
- **Values**: Notable (1), Minor (2), Serious (3), Major (4), Catastrophic (5), Disastrous (6)
- **Functions**: `getArabicName()`, `getEnglishName()`, `getScore()`, `getAllLevels()`

### 3. RiskLevel (RiskLevel)
- **Values**: Low (1), Medium (2), High (3), VeryHigh (4)
- **Functions**: `getArabicName()`, `getEnglishName()`, `getColor()`, `getEmoji()`, `getAllLevels()`

### 4. ControlType (ControlType)
- **Values**: Elimination (1), Substitution (2), EngineeringControls (3), AdministrativeControls (4), PPE (5)
- **Functions**: `getArabicName()`, `getEnglishName()`, `getHierarchyOrder()`, `getAllTypes()`

### 5. RiskStatus (RiskStatus)
- **Values**: Open (1), InProgress (2), Monitored (3), Closed (4)
- **Functions**: `getArabicName()`, `getEnglishName()`, `getStatusColor()`, `getEmoji()`, `getAllStatuses()`

### 6. HazardStatus (HazardStatus)
- **Values**: New (1), UnderReview (2), InProgress (3), Closed (4)
- **Functions**: `getArabicName()`, `getEnglishName()`, `getStatusColor()`, `getEmoji()`, `getAllStatuses()`

### 7. AcceptanceDecision (AcceptanceDecision)
- **Values**: Accept (1), Reduce (2), Stop (3)
- **Functions**: `getArabicName()`, `getEnglishName()`, `getAllDecisions()`

### 8. VerificationStatus (VerificationStatus)
- **Values**: NotVerified (1), InProgress (2), Verified (3)
- **Functions**: `getArabicName()`, `getEnglishName()`, `getColor()`, `getEmoji()`, `getAllStatuses()`

### 9. JSATaskStatus (JSATaskStatus)
- **Values**: Draft (1), Approved (2), Expired (3)
- **Functions**: `getArabicName()`, `getEnglishName()`, `getColor()`, `getEmoji()`, `getAllStatuses()`

### 10. EffectivenessResult (EffectivenessResult)
- **Values**: Effective (1), PartiallyEffective (2), NotEffective (3)
- **Functions**: `getArabicName()`, `getEnglishName()`, `getAllResults()`

### 11. ReviewStatus (ReviewStatus)
- **Values**: Open (1), Closed (2)
- **Functions**: `getArabicName()`, `getEnglishName()`, `getColor()`, `getEmoji()`, `getAllStatuses()`

## Usage Examples

### Basic Enum Usage

```typescript
import { LikelihoodLevel, RiskLevel, RiskCalculator } from '@/types/risk';

// Get enum values
const likelihood = LikelihoodLevel.Likely;
const arabicName = LikelihoodLevel.getArabicName(likelihood); // 'marjah'
const englishName = LikelihoodLevel.getEnglishName(likelihood); // 'Likely'
const score = LikelihoodLevel.getScore(likelihood); // 4

// Calculate risk level
const riskLevel = RiskCalculator.calculateRiskLevel(
  LikelihoodLevel.Likely,
  SeverityLevel.Serious
); // RiskLevel.High
```

### Form Dropdown Options

```typescript
import { RiskTranslator, LikelihoodLevel } from '@/types/risk';

// Get options for select dropdown
const likelihoodOptions = RiskTranslator.getSelectOptions(LikelihoodLevel, 'en');
// Result: [
//   { value: 1, label: 'Rare' },
//   { value: 2, label: 'Unlikely' },
//   { value: 3, label: 'Possible' },
//   { value: 4, label: 'Likely' },
//   { value: 5, label: 'VeryLikely' },
//   { value: 6, label: 'AlmostCertain' }
// ]
```

### Status Validation

```typescript
import { RiskValidator, VerificationStatus } from '@/types/risk';

// Check if verification is required
const needsVerification = RiskValidator.requiresVerification(
  VerificationStatus.NotVerified
); // true

// Check if risk requires immediate action
const urgent = RiskValidator.requiresImmediateAction(RiskLevel.VeryHigh); // true
```

### Status Transitions

```typescript
import { StatusTransition, RiskStatus } from '@/types/risk';

// Get valid next statuses
const nextStatuses = StatusTransition.getValidRiskStatusTransitions(
  RiskStatus.Open
); // [RiskStatus.InProgress, RiskStatus.Monitored]
```

### Color and Emoji Display

```typescript
import { RiskLevel, ColorMapper } from '@/types/risk';

// Get display properties
const level = RiskLevel.High;
const color = RiskLevel.getColor(level); // 'orange'
const emoji = RiskLevel.getEmoji(level); // 'orange'
const cssColor = ColorMapper.toCssColor(color); // '#f97316'
```

## Core Interfaces

The module also includes comprehensive TypeScript interfaces for:

- `Risk` - Main risk entity
- `Hazard` - Hazard entity
- `RiskControl` - Control measures
- `JSATask` - Job Safety Analysis tasks
- `RiskReview` - Review records
- Form data types for all entities
- API response types
- Filter types for search and filtering

## Import Patterns

```typescript
// Import all enums and utilities
import * from '@/types/risk';

// Import specific enums
import { LikelihoodLevel, SeverityLevel } from '@/types/risk';

// Import utilities
import { RiskCalculator, RiskTranslator } from '@/types/risk';

// Import interfaces
import { Risk, Hazard, RiskFormData } from '@/types/risk';
```

## Integration with Backend

These enums are designed to match the backend enum definitions exactly. The numeric values correspond to the backend enum values, ensuring seamless integration between frontend and backend systems.

The Arabic and English names match the backend localization, and the helper functions provide easy access to localized display values.
