# Accident Rate Calculator - API Integration Guide

## ✅ API Configuration

### Endpoint (Production)

```
POST https://project.demo.uvix10.com/SSMS/api/AccidentRate/calculate
```

### Headers

```
Authorization: Bearer {token}
Content-Type: application/json
```

### Authentication

The widget uses your existing `axiosInstance` from `@/libs/axios` which automatically:

- Injects the Bearer token from your session
- Handles authentication via interceptors
- Manages token refresh if needed

**No manual token handling required!**

## 📤 Request Format

### Example 1: Basic Request

```json
{
  "numberOfAccidents": 5000,
  "totalWorkHours": 180000000
}
```

### Example 2: Small Numbers

```json
{
  "numberOfAccidents": 5,
  "totalWorkHours": 9000000
}
```

### Example 3: Zero Accidents

```json
{
  "numberOfAccidents": 0,
  "totalWorkHours": 10000000
}
```

## 📥 Response Format

### Success Response

```json
{
  "frequencyRate": 27.78,
  "formula": "(5000 / 180000000) × 1000000 = 27.78",
  "interpretation": "This is a critical safety issue",
  "interpretationAr": "هذه مشكلة سلامة خطيرة",
  "warnings": ["High accident rate detected", "Immediate action required"],
  "warningsAr": ["تم اكتشاف معدل حوادث مرتفع", "مطلوب إجراء فوري"]
}
```

### Response Fields

| Field              | Type     | Required | Description                        |
| ------------------ | -------- | -------- | ---------------------------------- |
| `frequencyRate`    | number   | Yes      | Calculated accident frequency rate |
| `formula`          | string   | Yes      | Formula used for calculation (EN)  |
| `interpretation`   | string   | Yes      | Safety interpretation (EN)         |
| `interpretationAr` | string   | Yes      | Safety interpretation (AR)         |
| `warnings`         | string[] | No       | Warning messages (EN)              |
| `warningsAr`       | string[] | No       | Warning messages (AR)              |

## 🧠 Severity Detection

The widget automatically detects severity from the `interpretation` and `interpretationAr` fields:

### Critical (Red + Blink)

Triggers when interpretation contains:

- English: "critical", "high"
- Arabic: "خطير", "عالي"

**Example**:

```json
{
  "interpretation": "This is a critical safety issue",
  "interpretationAr": "هذه مشكلة سلامة خطيرة"
}
```

→ Result: **CRITICAL** (Red icon, blinking animation)

### Moderate (Orange + Pulse)

Triggers when interpretation contains:

- English: "moderate", "medium"
- Arabic: "متوسط", "وسط"

**Example**:

```json
{
  "interpretation": "Moderate safety concern",
  "interpretationAr": "قلق سلامة متوسط"
}
```

→ Result: **MODERATE** (Orange icon, pulse animation)

### Good (Green + No Animation)

Default when no critical/moderate keywords found:

- English: "good", "low"
- Arabic: "جيد", "منخفض"

**Example**:

```json
{
  "interpretation": "Good safety performance",
  "interpretationAr": "أداء سلامة جيد"
}
```

→ Result: **GOOD** (Green icon, no animation)

## 🔢 Input Normalization

The widget handles user-friendly input formats:

### User Input → API Request

| User Enters | Widget Sends | Description        |
| ----------- | ------------ | ------------------ |
| `9`         | `9`          | Direct number      |
| `9m`        | `9000000`    | Millions shorthand |
| `9M`        | `9000000`    | Case insensitive   |
| `180`       | `180`        | Direct number      |
| `180m`      | `180000000`  | 180 million        |
| `9,000,000` | `9000000`    | Formatted number   |

### Implementation

```typescript
import { normalizeWorkHours } from '@components/safety'

// User enters "180m"
const userInput = '180m'
const normalized = normalizeWorkHours(userInput) // Returns: 180000000

// Send to API
await calculate({
  numberOfAccidents: 5000,
  totalWorkHours: normalized // 180000000
})
```

## 🧪 Testing the API

### Test Case 1: Critical Scenario

```bash
curl -X POST https://project.demo.uvix10.com/SSMS/api/AccidentRate/calculate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "numberOfAccidents": 5000,
    "totalWorkHours": 180000000
  }'
```

**Expected**: High frequency rate, critical interpretation

### Test Case 2: Good Scenario

```bash
curl -X POST https://project.demo.uvix10.com/SSMS/api/AccidentRate/calculate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "numberOfAccidents": 5,
    "totalWorkHours": 180000000
  }'
```

**Expected**: Low frequency rate, good interpretation

### Test Case 3: Zero Accidents

```bash
curl -X POST https://project.demo.uvix10.com/SSMS/api/AccidentRate/calculate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "numberOfAccidents": 0,
    "totalWorkHours": 180000000
  }'
```

**Expected**: Zero frequency rate, excellent interpretation

## 🔐 Authentication Flow

### How It Works

1. **User logs in** → Session created with access token
2. **Widget makes API call** → `axiosInstance.post(...)`
3. **Axios interceptor** → Automatically adds `Authorization: Bearer {token}`
4. **API validates token** → Returns response
5. **Widget displays result** → With severity detection

### Token Source

The widget uses your existing authentication system:

```typescript
// src/libs/axios.ts (already configured)
axiosInstance.interceptors.request.use(async config => {
  let session

  if (typeof window === 'undefined') {
    // Server-side
    session = await getServerSession(authOptions)
  } else {
    // Client-side
    session = await getSession()
  }

  if (session?.accessToken) {
    config.headers.Authorization = `Bearer ${session.accessToken}`
  }

  return config
})
```

**No additional configuration needed!**

## ⚠️ Error Handling

### Common Errors

#### 401 Unauthorized

```json
{
  "status": 401,
  "message": "Unauthorized"
}
```

**Cause**: Invalid or expired token  
**Widget Behavior**: Shows error message, user needs to re-login

#### 400 Bad Request

```json
{
  "status": 400,
  "message": "Invalid input data"
}
```

**Cause**: Invalid request format  
**Widget Behavior**: Shows validation error

#### 500 Server Error

```json
{
  "status": 500,
  "message": "Internal server error"
}
```

**Cause**: Backend issue  
**Widget Behavior**: Shows error message with retry option

### Error Display

The widget shows user-friendly error messages:

```typescript
// Error from API
{
  "message": "Invalid work hours value"
}

// Widget displays:
"Failed to calculate: Invalid work hours value"
```

## 📊 Real-World Examples

### Example 1: Manufacturing Plant

```typescript
// User input:
Accidents: 50
Work Hours: 180m

// API request:
{
  "numberOfAccidents": 50,
  "totalWorkHours": 180000000
}

// API response:
{
  "frequencyRate": 0.28,
  "interpretation": "Good safety performance",
  "interpretationAr": "أداء سلامة جيد"
}

// Widget shows:
✅ Green icon, no animation
Rate: 0.28
Status: Good safety performance
```

### Example 2: Construction Site

```typescript
// User input:
Accidents: 500
Work Hours: 50m

// API request:
{
  "numberOfAccidents": 500,
  "totalWorkHours": 50000000
}

// API response:
{
  "frequencyRate": 10.0,
  "interpretation": "Critical safety issue",
  "interpretationAr": "مشكلة سلامة خطيرة",
  "warnings": ["Immediate action required"]
}

// Widget shows:
🔴 Red icon, blinking
Rate: 10.0
Status: Critical safety issue
⚠️ Warning: Immediate action required
```

## 🔍 Debugging

### Enable Debug Logging

Add to `useAccidentRate.ts`:

```typescript
const calculate = useCallback(async (data: AccidentRateRequest) => {
  console.log('🔵 API Request:', data)

  try {
    const response = await axiosInstance.post(...)
    console.log('✅ API Response:', response.data)

    const severity = detectSeverity(...)
    console.log('🎯 Detected Severity:', severity)

    return result
  } catch (err) {
    console.error('❌ API Error:', err)
    throw err
  }
}, [])
```

### Check Network Tab

1. Open DevTools → Network tab
2. Click widget → Enter data → Calculate
3. Look for request to `AccidentRate/calculate`
4. Check:
   - Request headers (Authorization present?)
   - Request payload (correct format?)
   - Response status (200 OK?)
   - Response data (correct format?)

## ✅ Integration Checklist

- [x] API endpoint configured (production URL)
- [x] Authentication via existing axios instance
- [x] Request format matches API contract
- [x] Response format handled correctly
- [x] Severity detection from interpretation fields
- [x] Input normalization (9m → 9000000)
- [x] Error handling implemented
- [x] Bilingual support (EN/AR)
- [x] Visual feedback based on severity
- [x] Warnings display support

## 🚀 Ready to Use!

The widget is **fully integrated** with the production API. Just:

1. Ensure user is logged in (has valid token)
2. Click shield icon in header
3. Enter accident data
4. Click Calculate
5. View results with severity indicator

**No backend changes needed. No mocking. Production-ready!**

---

**API Endpoint**: `https://project.demo.uvix10.com/SSMS/api/AccidentRate/calculate`  
**Authentication**: Automatic via axios interceptor  
**Status**: ✅ Ready for Production
