# 📘 Module 4: Training & Capacity Building — Full Implementation Plan

> Extracted from both specification PDFs with exact API contracts, entity states, and workflow.

---

## 1️⃣ Module Overview

This module manages training & capacity building from program creation to certificate issuance and evaluation.

**6 Core Services:**

| # | Service | English | Arabic |
|---|---------|---------|--------|
| 1 | Training Programs | إنشاء وإدارة البرامج التدريبية | `Training Programs Management` |
| 2 | Training Plans | إعداد الخطط السنوية للتدريب | `Training Planning & Scheduling` |
| 3 | Training Sessions | جدولة وتنفيذ الدورات التدريبية | `Training Sessions` |
| 4 | Training Attendance | تسجيل ومتابعة حضور الموظفين | `Training Attendance` |
| 5 | Training Certificates | إدارة الشهادات وإصدارها | `Training Certificates` |
| 6 | Training Evaluation | تقييم جودة التدريب من المتدربين | `Training Evaluation` |

---

## 2️⃣ Roles & Permissions

| Role | Permissions | Screens |
|------|-------------|---------|
| **Training Manager** | All permissions (Create, Schedule, Issue Certificates) | All screens |
| **Safety Manager** | View reports, Approve programs | 1, 2, 3, 4, 8, 9, 10, 11 |
| **Training Supervisor** | Record attendance, Manage sessions | 3, 4, 5, 6, 7, 8 |
| **Trainer** | View assigned sessions, Record evaluation results | 3, 4, 8 |
| **Employee** | View my programs, Record attendance, Evaluate sessions | 3, 4, 5, 6, 7 |

---

## 3️⃣ Entity States (Enums)

### Program Status
| Status | Code | Color |
|--------|------|-------|
| Active | `Active` | 🟢 |
| Inactive | `Inactive` | ⚫ |

### Session Status
| Status | Code | Color |
|--------|------|-------|
| Planned | `Planned` | 🟡 |
| In Progress | `InProgress` | 🔵 |
| Completed | `Completed` | ✅ |
| Cancelled | `Cancelled` | ⚫ |

### Attendance Status
| Status | Code | Color |
|--------|------|-------|
| Present | `Present` | 🟢 |
| Absent | `Absent` | 🔴 |
| Excused | `Excused` | 🟡 |

### Trainee Rating (5 Stars)
| Rating | Code | Stars |
|--------|------|-------|
| Poor | `OneStar` | ⭐ |
| Fair | `TwoStars` | ⭐⭐ |
| Good | `ThreeStars` | ⭐⭐⭐ |
| Very Good | `FourStars` | ⭐⭐⭐⭐ |
| Excellent | `FiveStars` | ⭐⭐⭐⭐⭐ |

### Evaluation Rating
| Rating | Code | Color |
|--------|------|-------|
| Poor | `Poor` | 🔴 |
| Fair | `Fair` | 🟠 |
| Good | `Good` | 🟡 |
| Very Good | `VeryGood` | 🟢 |
| Excellent | `Excellent` | 🔵 |

---

## 4️⃣ All 16 Screens & Their APIs

---

### Screen 1: Training Dashboard (`/training/dashboard`)
**Permission:** TrainingManager, SafetyManager

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | GET | `/api/Training/statistics` | Fetch training statistics |

**Response:**
```json
{
  "totalPrograms": 7,
  "activePrograms": 7,
  "totalSessions": 6,
  "plannedSessions": 2,
  "completedSessions": 3,
  "inProgressSessions": 1,
  "totalAttendees": 18,
  "presentCount": 15,
  "absentCount": 3,
  "attendanceRate": 83.33,
  "totalCertificates": 12,
  "expiringCertificates": 2,
  "averageTrainerRating": 4.2,
  "averageContentRating": 4.1,
  "averageSatisfaction": 4.3,
  "programsByCategory": { "تأهيلي": 1, "متخصص": 4, "تطويري": 1, "ورش عمل": 1 },
  "sessionsByStatus": { "مخطط": 2, "قيد التنفيذ": 1, "مكتمل": 3 },
  "certificatesByProgram": { "التدريب العام على السلامة": 4, "الإسعافات الأولية": 3, "التدريب على مكافحة الحرائق": 2 }
}
```

---

### Screen 2: Programs List (`/training/programs`)
**Permission:** TrainingManager, SafetyManager

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | GET | `/api/Training/programs` | Fetch all programs |
| 2 | GET | `/api/Training/programs?category=Specialized` | Filter by category |
| 3 | GET | `/api/Training/programs?status=Active` | Filter by status |

**Response (Program item):**
```json
{
  "id": "prog-001",
  "programNumber": "TRP-2026-0001",
  "name": "General Safety Training",
  "nameAr": "التدريب العام على السلامة",
  "category": "Qualification",
  "categoryName": "تأهيلي",
  "deliveryType": "InPerson",
  "deliveryTypeName": "حضوري",
  "targetDepartmentName": "إدارة السلامة",
  "durationHours": 8,
  "providerName": null,
  "status": "Active",
  "statusName": "نشط",
  "statusColor": "🟢",
  "hasPreTest": true,
  "hasPostTest": true,
  "passingScore": 70,
  "createdAt": "2026-01-01T00:00:00"
}
```

---

### Screen 3: Create Training Program (`/training/programs/create`)
**Permission:** TrainingManager

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | GET | `/api/Training/programs/generate-number` | Generate program number |
| 2 | GET | `/api/Departments` | Fetch target departments |
| 3 | GET | `/api/ExternalEntities` | Fetch external training providers |
| 4 | POST | `/api/Training/programs` | Create training program |

**Request Body (POST):**
```json
{
  "name": "Advanced Safety Training",
  "nameAr": "التدريب المتقدم للسلامة",
  "category": "Specialized",
  "deliveryType": "InPerson",
  "targetDepartmentId": "dept-001",
  "objective": "Train employees on advanced safety procedures",
  "objectiveAr": "تدريب الموظفين على إجراءات السلامة المتقدمة",
  "durationHours": 16,
  "providerId": null,
  "hasPreTest": true,
  "hasPostTest": true,
  "passingScore": 75
}
```

---

### Screen 4: Program Details (`/training/programs/{id}`)
**Permission:** TrainingManager, SafetyManager

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | GET | `/api/Training/programs/{id}` | Fetch program details |
| 2 | PUT | `/api/Training/programs/{id}` | Update program |
| 3 | DELETE | `/api/Training/programs/{id}` | Delete program |
| 4 | PATCH | `/api/Training/programs/{id}/toggle` | Toggle active/inactive |

---

### Screen 5: Training Plans List (`/training/plans`)
**Permission:** TrainingManager

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | GET | `/api/Training/plans` | Fetch all plans |
| 2 | GET | `/api/Training/plans?year=2026` | Filter by year |

**Response (Plan item):**
```json
{
  "id": "plan-001",
  "year": 2026,
  "sessions": [...],
  "createdByName": "Training Coordinator",
  "createdAt": "2026-01-01T00:00:00"
}
```

---

### Screen 6: Create Training Plan (`/training/plans/create`)
**Permission:** TrainingManager

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | POST | `/api/Training/plans` | Create training plan |

**Request Body:**
```json
{ "year": 2027 }
```

---

### Screen 7: Sessions List (`/training/sessions`)
**Permission:** TrainingManager, TrainingSupervisor, Trainer, Employee

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | GET | `/api/Training/sessions` | Fetch all sessions |
| 2 | GET | `/api/Training/sessions?status=Planned` | Filter by status |
| 3 | GET | `/api/Training/sessions?programId={id}` | Filter by program |
| 4 | GET | `/api/Training/sessions?planId={id}` | Filter by plan |

**Response (Session item):**
```json
{
  "id": "ses-001",
  "sessionNumber": "TRS-2026-0001",
  "programId": "prog-001",
  "programName": "General Safety Training",
  "programNameAr": "التدريب العام على السلامة",
  "startDate": "2026-03-01T00:00:00",
  "endDate": "2026-03-01T00:00:00",
  "startTime": "2026-03-01T09:00:00",
  "endTime": "2026-03-01T17:00:00",
  "location": "Training Room A",
  "locationAr": "غرفة التدريب أ",
  "trainerName": "Ahmed Mohamed",
  "plannedParticipants": 20,
  "actualParticipants": 18,
  "status": "Completed",
  "statusName": "مكتمل",
  "statusColor": "✅",
  "attendances": [...],
  "evaluations": [...]
}
```

---

### Screen 8: Create Training Session (`/training/sessions/create`)
**Permission:** TrainingManager

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | GET | `/api/Training/sessions/generate-number` | Generate session number |
| 2 | GET | `/api/Training/programs` | Fetch programs |
| 3 | GET | `/api/Training/plans` | Fetch plans |
| 4 | GET | `/api/Employees` | Fetch employees (trainers & participants) |
| 5 | GET | `/api/ExternalEntities` | Fetch external trainers |
| 6 | POST | `/api/Training/sessions` | Create session |

**Request Body (POST):**
```json
{
  "planId": "plan-001",
  "programId": "prog-001",
  "startDate": "2026-04-15T00:00:00",
  "endDate": "2026-04-16T00:00:00",
  "startTime": "2026-04-15T09:00:00",
  "endTime": "2026-04-16T17:00:00",
  "location": "Training Room B",
  "locationAr": "غرفة التدريب ب",
  "onlineLink": null,
  "trainerId": "user-001",
  "externalTrainerName": null,
  "plannedParticipants": 15,
  "employeeIds": ["user-002", "user-003", "user-004"]
}
```

---

### Screen 9: Session Details (`/training/sessions/{id}`)
**Permission:** TrainingManager, TrainingSupervisor, Trainer, Employee

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | GET | `/api/Training/sessions/{id}` | Fetch session details |
| 2 | PUT | `/api/Training/sessions/{id}` | Update session |
| 3 | DELETE | `/api/Training/sessions/{id}` | Delete session |
| 4 | POST | `/api/Training/sessions/{id}/start` | Start session |
| 5 | POST | `/api/Training/sessions/{id}/end` | End session |
| 6 | GET | `/api/Training/sessions/{id}/attendances` | Fetch attendance list |
| 7 | GET | `/api/Training/sessions/{id}/evaluations` | Fetch evaluations |
| 8 | GET | `/api/Training/sessions/{id}/attachments` | Fetch attachments |
| 9 | POST | `/api/Training/sessions/{id}/attendances/bulk` | Add employees to session |
| 10 | POST | `/api/Training/sessions/{id}/attachments` | Upload attachment |

---

### Screen 10: Attendance Registration (`/training/sessions/{id}/attendance`)
**Permission:** TrainingSupervisor, Trainer

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | GET | `/api/Training/sessions/{id}/attendances` | Fetch attendance list |
| 2 | POST | `/api/Training/attendances` | Record employee attendance |
| 3 | PUT | `/api/Training/attendances/{id}` | Update attendance (rating, scores) |

**POST Request Body:**
```json
{
  "sessionId": "ses-001",
  "employeeId": "user-002",
  "status": "Present",
  "attendanceTime": "2026-03-01T09:00:00",
  "signature": "data:image/png;base64,..."
}
```

**PUT Request Body:**
```json
{
  "id": "att-001",
  "rating": "FiveStars",
  "preTestScore": 85,
  "postTestScore": 92,
  "notes": "Excellent participation"
}
```

---

### Screen 11: Training Evaluation (`/training/sessions/{id}/evaluate`)
**Permission:** Employee (for sessions they attended)

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | POST | `/api/Training/evaluations` | Submit evaluation |
| 2 | PUT | `/api/Training/evaluations/{id}` | Update evaluation |

**Request Body:**
```json
{
  "sessionId": "ses-001",
  "trainerPerformance": "Excellent",
  "contentQuality": "VeryGood",
  "overallSatisfaction": "Excellent",
  "notes": "Excellent training, very useful"
}
```

---

### Screen 12: Certificates List (`/training/certificates`)
**Permission:** TrainingManager, Employee (own certificates only)

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | GET | `/api/Training/certificates` | Fetch all certificates |
| 2 | GET | `/api/Training/certificates?employeeId={id}` | Filter by employee |
| 3 | GET | `/api/Training/certificates/expiring?days=30` | Expiring soon |

**Response (Certificate item):**
```json
{
  "id": "cert-001",
  "certificateNumber": "TRC-2026-0001",
  "employeeId": "user-002",
  "employeeName": "Ahmed Mohamed",
  "programId": "prog-001",
  "programName": "General Safety Training",
  "sessionId": "ses-001",
  "issueDate": "2026-03-08T00:00:00",
  "expiryDate": "2027-03-08T00:00:00",
  "fileUrl": "/uploads/certificates/file.pdf",
  "fileName": "certificate.pdf",
  "issuedByName": "Safety Manager",
  "createdAt": "2026-03-08T00:00:00"
}
```

---

### Screen 13: Create Certificate (`/training/certificates/create`)
**Permission:** TrainingManager

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | GET | `/api/Training/certificates/generate-number` | Generate certificate number |
| 2 | GET | `/api/Employees` | Fetch employees |
| 3 | GET | `/api/Training/programs` | Fetch programs |
| 4 | GET | `/api/Training/sessions` | Fetch completed sessions |
| 5 | POST | `/api/Training/certificates` | Create certificate |
| 6 | POST | `/api/Training/certificates/{id}/upload` | Upload certificate file |

**POST Request Body:**
```json
{
  "employeeId": "user-002",
  "programId": "prog-001",
  "sessionId": "ses-001",
  "issueDate": "2026-03-08T00:00:00",
  "expiryDate": "2027-03-08T00:00:00",
  "notes": "Completed successfully"
}
```

---

### Screen 14: Certificate Details (`/training/certificates/{id}`)
**Permission:** TrainingManager, Employee (own certificate)

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | GET | `/api/Training/certificates/{id}` | Fetch certificate details |
| 2 | GET | `/api/Training/certificates/{id}/download` | Download certificate file |
| 3 | DELETE | `/api/Training/certificates/{id}` | Delete certificate |

---

### Screen 15: Employee Training Record (`/training/employees/{id}/record`)
**Permission:** TrainingManager, Employee (own record)

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | GET | `/api/Training/employees/{id}/record` | Fetch employee training record |

**Response:**
```json
{
  "employeeId": "user-002",
  "employeeName": "Ahmed Mohamed",
  "totalTrainingHours": 32,
  "totalCertificates": 3,
  "certificates": [...],
  "attendances": [...],
  "trainingByCategory": { "تأهيلي": 1, "متخصص": 2 }
}
```

---

### Screen 16: Training Attachments (`/training/sessions/{id}/attachments`)
**Permission:** TrainingManager, TrainingSupervisor

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | GET | `/api/Training/sessions/{id}/attachments` | Fetch attachments |
| 2 | POST | `/api/Training/sessions/{id}/attachments` | Upload attachment |
| 3 | DELETE | `/api/Training/attachments/{id}` | Delete attachment |
| 4 | GET | `/api/Training/attachments/{id}/download` | Download attachment |

---

## 5️⃣ Full Workflow (10 Steps)

```
1. Create Training Program        → POST /api/Training/programs         (Training Manager)
        ↓
2. Create Annual Training Plan    → POST /api/Training/plans            (Training Manager)
        ↓
3. Schedule Training Session      → POST /api/Training/sessions         (Training Manager)
   (Select: program, date, location, trainer, participants)
        ↓
4. Send Notifications to Participants (System - SignalR)
   📚 "دورة تدريبية جديدة: {ProgramName} في {StartDate}"
        ↓
5. Start Session                  → POST /api/Training/sessions/{id}/start    (Training Supervisor)
        ↓
6. Record Attendance              → POST /api/Training/attendances            (Training Supervisor)
                                  → PUT  /api/Training/attendances/{id}
        ↓
7. End Session                    → POST /api/Training/sessions/{id}/end      (Training Supervisor)
        ↓
8. Evaluate Session (Participants) → POST /api/Training/evaluations           (Employees)
        ↓
9. Issue Certificates             → POST /api/Training/certificates           (Training Manager)
                                  → POST /api/Training/certificates/{id}/upload
        ↓
10. Update Employee Training Record (System - Automatic on certificate issuance)
```

---

## 6️⃣ Notifications

| Event | Recipients | Template |
|-------|-----------|----------|
| New session created | Participants | 📚 "دورة تدريبية جديدة: {ProgramName} في {StartDate}" |
| Reminder: tomorrow | Participants, Trainer | ⏰ "تذكير دورة تدريبية غداً: {ProgramName} الساعة {StartTime}" |
| Reminder: 3 days | Participants | 📅 "تذكير دورة تدريبية بعد 3 أيام: {ProgramName}" |
| Session started | Participants | 🚀 "بدء الدورة التدريبية: {ProgramName}" |
| Session ended | Participants | ✅ "انتهاء الدورة التدريبية: {ProgramName}" |
| Certificate issued | Employee | 🎓 "شهادة تدريب جديدة: {ProgramName}" |
| Certificate expiring (30 days) | Employee | ⚠ "شهادة {ProgramName} ستنتهي خلال {DaysLeft} يوم" |
| Certificate expired | Employee, Training Manager | 🔴 "شهادة {ProgramName} منتهية الصلاحية" |

---

## 📂 File Structure

```
src/
├── app/[lang]/(modules)/training/
│   ├── page.tsx                              # Redirect to dashboard
│   ├── dashboard/page.tsx                    # Screen 1
│   ├── programs/
│   │   ├── page.tsx                          # Screen 2: List
│   │   ├── create/page.tsx                   # Screen 3: Create
│   │   └── [id]/page.tsx                     # Screen 4: Details
│   ├── plans/
│   │   ├── page.tsx                          # Screen 5: List
│   │   └── create/page.tsx                   # Screen 6: Create
│   ├── sessions/
│   │   ├── page.tsx                          # Screen 7: List
│   │   ├── create/page.tsx                   # Screen 8: Create
│   │   └── [id]/
│   │       ├── page.tsx                      # Screen 9: Details
│   │       ├── attendance/page.tsx           # Screen 10: Attendance
│   │       ├── evaluate/page.tsx             # Screen 11: Evaluation
│   │       └── attachments/page.tsx          # Screen 16: Attachments
│   ├── certificates/
│   │   ├── page.tsx                          # Screen 12: List
│   │   ├── create/page.tsx                   # Screen 13: Create
│   │   └── [id]/page.tsx                     # Screen 14: Details
│   └── employees/
│       └── [id]/
│           └── record/page.tsx              # Screen 15: Employee Record
│
├── views/smss/module4/
│   ├── dashboard/
│   │   └── TrainingDashboardView.tsx         # (migrate existing)
│   ├── programs/
│   │   ├── ProgramsList.tsx
│   │   ├── ProgramForm.tsx
│   │   └── details/
│   │       ├── ProgramDetailsView.tsx
│   │       └── components/
│   │           ├── OverviewSection.tsx
│   │           └── SessionsTab.tsx
│   ├── plans/
│   │   ├── PlansList.tsx
│   │   └── PlanForm.tsx
│   ├── sessions/
│   │   ├── SessionsList.tsx
│   │   ├── SessionForm.tsx
│   │   └── details/
│   │       ├── SessionDetailsView.tsx
│   │       └── components/
│   │           ├── SessionOverview.tsx
│   │           ├── AttendanceSheet.tsx
│   │           ├── EvaluationSection.tsx
│   │           └── AttachmentsSection.tsx
│   ├── certificates/
│   │   ├── CertificatesList.tsx
│   │   ├── CertificateForm.tsx
│   │   └── CertificateDetailsView.tsx
│   └── employees/
│       └── EmployeeTrainingRecord.tsx
│
├── services/training/
│   ├── index.ts
│   ├── programs.ts
│   ├── plans.ts
│   ├── sessions.ts
│   ├── attendance.ts
│   ├── certificates.ts
│   ├── evaluation.ts
│   └── employeeRecord.ts
│
├── types/training/
│   ├── index.ts
│   ├── program.ts
│   ├── plan.ts
│   ├── session.ts
│   ├── attendance.ts
│   ├── certificate.ts
│   ├── evaluation.ts
│   ├── employeeRecord.ts
│   └── enums.ts
│
├── hooks/
│   ├── useTrainingPrograms.ts
│   ├── useTrainingPlans.ts
│   ├── useTrainingSessions.ts
│   ├── useTrainingCertificates.ts
│   └── useTrainingEvaluations.ts
│
└── utils/mappers/
    └── training.mapper.ts
```

---

## 🔄 Implementation Phases

### Phase 1: Foundation & Infrastructure
- [ ] Define all TypeScript types in `src/types/training/`
- [ ] Add all API endpoints to `src/configs/endpointPaths.ts`
- [ ] Create all service files in `src/services/training/`
- [ ] Add i18n entries for `module_4` in `ar.json` and `en.json`
- [ ] Create route structure in `src/app/[lang]/(modules)/training/`
- [ ] Update navigation menus (uncomment + add new entries)

### Phase 2: Programs (Screens 2, 3, 4)
- [ ] `ProgramsList.tsx` — Paginated table with category/status filters
- [ ] `ProgramForm.tsx` — Create/Edit dialog
- [ ] `ProgramDetailsView.tsx` — Detail page with toggle active/inactive
- [ ] `useTrainingPrograms.ts` hook

### Phase 3: Plans & Sessions (Screens 5, 6, 7, 8, 9)
- [ ] `PlansList.tsx` + `PlanForm.tsx`
- [ ] `SessionsList.tsx` + `SessionForm.tsx`
- [ ] `SessionDetailsView.tsx` with start/end actions
- [ ] Related hooks

### Phase 4: Attendance & Evaluation (Screens 10, 11)
- [ ] `AttendanceSheet.tsx` — Employee list with status toggles, signature, pre/post test scores
- [ ] `EvaluationSection.tsx` — Rating form (trainer, content, satisfaction)

### Phase 5: Certificates & Employee Record (Screens 12, 13, 14, 15)
- [ ] `CertificatesList.tsx` with expiry alerts
- [ ] `CertificateForm.tsx` with file upload
- [ ] `CertificateDetailsView.tsx` with download
- [ ] `EmployeeTrainingRecord.tsx` — Full training history

### Phase 6: Dashboard Migration & Polish (Screens 1, 16)
- [ ] Migrate existing dashboard from `apps/training/dashboard` → `modules/training/`
- [ ] `AttachmentsSection.tsx` for session materials
- [ ] Final i18n review + build verification

---

## ✅ Verification Plan

### Automated
- `pnpm run build` — Zero TypeScript errors
- Navigate all 16 routes successfully

### Manual
- Forms submit correctly to APIs
- Tables load with pagination and filters
- Session start/end workflow works
- Certificate file upload/download works
- Navigation menu shows all items correctly
- Arabic + English switching works
- Responsive on mobile/tablet
