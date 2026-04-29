# Incidents Module - Documentation & API Summary

## 1. Incident Flow
The incident lifecycle follows these stages:
1. **Initial Report**: Reporter submits basic details (Type, Date, Location, Description).
   - API: `POST /api/Incident`
2. **Assignment (Safety Manager)**: Assigns a Direct Officer.
   - API: `POST /api/Incident/{id}/assign-officer/{officerId}`
3. **Data Completion (Direct Officer)**: Completes detailed info (Injuries, Witnesses, Initial Causes, Site Sketch, 5W+H).
   - API: `PUT /api/Incident/{id}`
4. **Investigation Decision (Safety Manager)**: Decides whether to investigate.
   - API: `POST /api/Incident/{id}/decide-investigation`
5. **Investigation Team Formation**: If investigation is required, a task is created and a team is formed.
   - API: `POST /api/Incident/investigations`
6. **Investigation Completion**: Team performs RCA, 5W+H, and proposes Action Plan.
   - API: `POST /api/Incident/investigations/{taskId}/root-causes`
   - API: `POST /api/Incident/investigations/{taskId}/action-plans`

## 2. Injuries
- **Fields**: `personName`, `jobTitle`, `companyName`, `idNumber`, `injuryType`, `bodyArea`, `treatmentType`, `isEmployee`, `employeeId`.
- **Enums**:
  - `InjuryType`: 0=Minor, 1=Major, 2=Fatal (Wait, check Lookup API).
  - `TreatmentType`: 0=First Aid, 1=Clinic, 2=Hospital.
- **Body Map**: Visual selection of `bodyArea` is required.

## 3. Witnesses
- **Fields**: `name`, `idNumber`, `jobTitle`, `statement`, `questions` (Array of Q&A), `attachment`.

## 4. Causes
- **Initial Causes**: Added by Direct Officer during Data Completion.
- **Root Causes**: Added by Investigation Team during Investigation.
- **Lookup**: Must use `GET /api/Lookups/incident-causes`.

## 5. Investigation & Decision
- **Decision**: `isRequired`, `justification`, `decisionDate`.
- **Investigation Task**: `title`, `objective`, `startDate`, `endDate`, `team` (Array of `userId`).
- **5W+H**: What, Where, When, Who, Why, How.

## 6. API Endpoints Reference
- `GET /api/Incident`: List
- `POST /api/Incident`: Create
- `PUT /api/Incident/{id}`: Update/Complete
- `GET /api/Lookups/incident-types`: Lookups for types
- `GET /api/Lookups/incident-causes`: Lookups for causes
- `POST /api/Incident/{id}/injuries`: Injury CRUD
- `POST /api/Incident/{id}/witnesses`: Witness CRUD
- `POST /api/Incident/{id}/decide-investigation`: Decision
- `POST /api/Incident/investigations`: Create Investigation
