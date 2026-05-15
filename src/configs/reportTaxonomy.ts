/**
 * Report Taxonomy — Single Source of Truth
 *
 * Derived from the Excel classification provided by the domain team.
 * This file drives:
 *   - Generator UI (category → report → template selection)
 *   - Template classification (every template must belong to a category)
 *   - Schedule report-type selection
 *   - Dashboard category breakdown
 *   - Prebuilt report mapping
 *
 * Rules:
 *   - NEVER hardcode category names or report codes anywhere else
 *   - ALWAYS reference REPORT_TAXONOMY or its helpers
 *   - apiType is optional until backend confirms enum mapping
 */

// ─── Category keys ────────────────────────────────────────────────────────────

export type ReportCategoryKey =
  | 'employee'
  | 'incident'
  | 'correctiveActions'
  | 'chemical'
  | 'confinedSpaces'
  | 'contractors'
  | 'equipmentSafety'
  | 'hotWork'
  | 'jobSafety'
  | 'loto'
  | 'processSafety'
  | 'safetyBudget'
  | 'audits'

// ─── Interfaces ───────────────────────────────────────────────────────────────

/** Describes the type of a dynamic parameter for the form engine */
export type ParameterFieldType = 'date' | 'number' | 'select' | 'text'

export interface ReportDefinition {

  /** Unique code — used as stable identifier across UI and API mapping */
  code: string

  /** English display name */
  name: string

  /** Arabic display name */
  nameAr: string

  /** Parent category */
  category: ReportCategoryKey

  /**
   * Backend enum value for this report type.
   * Optional — left undefined until backend confirms the mapping.
   * Use mapReportCodeToApiType() to resolve.
   */
  apiType?: number

  /** Whether this report has a prebuilt endpoint */
  prebuiltKey?: string

  /**
   * Optional schema for dynamic form generation.
   * Keys are parameter names (e.g. 'StartDate'), values are field types.
   * When present, the generator uses this to render smarter fields.
   * Falls back to template.requiredParameters when absent.
   */
  parameterSchema?: Record<string, ParameterFieldType>
}

export interface ReportCategory {
  key: ReportCategoryKey

  /** English category name */
  name: string

  /** Arabic category name */
  nameAr: string

  /** Remix icon class */
  icon: string

  /** Accent color for UI */
  color: string
  reports: ReportDefinition[]
}

// ─── Taxonomy ─────────────────────────────────────────────────────────────────

// ─── Taxonomy ─────────────────────────────────────────────────────────────────
//
// IMPORTANT — apiType values:
//   Only set apiType when the backend enum value is CONFIRMED.
//   Unconfirmed reports must have apiType: undefined so the engine throws
//   a clear "[ReportExecutionEngine] not supported" error instead of sending
//   a wrong type number to the backend.
//
//   Confirmed so far (from backend error messages + working prebuilt endpoints):
//     0  = SafetyBudget   (BUDGET_EXP — prebuilt works)
//     1  = Employee       (EMP_FULL — prebuilt works)
//     2  = Training       (INC_TRAINING_RECORDS — prebuilt works)
//     3  = EquipmentDrivers (EMP_DRIVERS — prebuilt works)
//     4  = CorrectiveActions (CA_OPEN — prebuilt works)
//     5  = IncidentAnalysis (INC_FULL — prebuilt works)
//     25 = ProcessSafety  (confirmed from backend error — NOT LOTO)
//
//   All other values are UNCONFIRMED — leave apiType: undefined.

export const REPORT_TAXONOMY: ReportCategory[] = [
  {
    key: 'employee',
    name: 'Employee Reports',
    nameAr: 'تقارير الموظفين',
    icon: 'ri-team-line',
    color: '#008FFB',
    reports: [
      {
        code: 'EMP_FULL',
        name: 'Full Employee Report',
        nameAr: 'تقرير الموظف (كامل)',
        category: 'employee',

        // Confirmed: prebuilt endpoint works
        prebuiltKey: 'employeeFull',
        parameterSchema: { DepartmentId: 'select' }
      },
      {
        code: 'EMP_TRAINING',
        name: 'Individual Employee Training',
        nameAr: 'التدريب الفردي للموظفين',
        category: 'employee',

        // Unconfirmed — do not set apiType
        parameterSchema: { StartDate: 'date', EndDate: 'date', DepartmentId: 'select' }
      },
      {
        code: 'EMP_DRIVERS',
        name: 'Equipment & Transport Drivers',
        nameAr: 'السائقين لمعدات الحركة والنقل',
        category: 'employee',

        // Confirmed: prebuilt endpoint works
        prebuiltKey: 'equipmentDrivers'
      },
      {
        code: 'EMP_RESPIRATOR',
        name: 'Respiratory Equipment Users',
        nameAr: 'مستخدمي أجهزة التنفس',
        category: 'employee',

        // Unconfirmed
        parameterSchema: { DepartmentId: 'select' }
      }
    ]
  },
  {
    key: 'incident',
    name: 'Incidents / Occurrences',
    nameAr: 'الحوادث / الوقائع',
    icon: 'ri-error-warning-line',
    color: '#FF4560',
    reports: [
      {
        code: 'INC_FULL',
        name: 'Incident Report — Full',
        nameAr: 'تقرير الحادث - التقرير كامل',
        category: 'incident',

        // Confirmed: prebuilt endpoint works
        prebuiltKey: 'incidentAnalysis',
        parameterSchema: { StartDate: 'date', EndDate: 'date', DepartmentId: 'select' }
      },
      {
        code: 'INC_COST',
        name: 'Incident Cost Reports',
        nameAr: 'تقارير تكلفة الحوادث',
        category: 'incident',

        // Unconfirmed
        parameterSchema: { StartDate: 'date', EndDate: 'date' }
      },
      {
        code: 'INC_TRAINING',
        name: 'Training',
        nameAr: 'التدريب',
        category: 'incident',

        // Unconfirmed
        parameterSchema: { StartDate: 'date', EndDate: 'date', DepartmentId: 'select' }
      },
      {
        code: 'INC_TRAINING_RECORDS',
        name: 'Completed Training Records',
        nameAr: 'سجلات التدريب المكتملة',
        category: 'incident',

        // Confirmed: prebuilt endpoint works
        prebuiltKey: 'completedTraining',
        parameterSchema: { StartDate: 'date', EndDate: 'date' }
      },
      {
        code: 'INC_CHEMICAL',
        name: 'Chemical Exposures',
        nameAr: 'التعرضات الكيميائية',
        category: 'incident',

        // Unconfirmed
        parameterSchema: { StartDate: 'date', EndDate: 'date', DepartmentId: 'select' }
      },
      {
        code: 'INC_INSPECTION',
        name: 'Inspections',
        nameAr: 'التفتيش',
        category: 'incident',

        // Unconfirmed
        parameterSchema: { StartDate: 'date', EndDate: 'date' }
      },
      {
        code: 'INC_INVESTIGATION',
        name: 'Incident Investigations',
        nameAr: 'التحقيقات في الحوادث',
        category: 'incident',

        // Unconfirmed
        parameterSchema: { StartDate: 'date', EndDate: 'date' }
      },
      {
        code: 'INC_INJURIES',
        name: 'Injuries & Incidents',
        nameAr: 'الاصابات والحوادث',
        category: 'incident',

        // Unconfirmed
        parameterSchema: { StartDate: 'date', EndDate: 'date', DepartmentId: 'select' }
      },
      {
        code: 'INC_DISEASE',
        name: 'Infectious Diseases',
        nameAr: 'الامراض المعدية',
        category: 'incident',

        // Unconfirmed
        parameterSchema: { StartDate: 'date', EndDate: 'date' }
      },
      {
        code: 'INC_WASTE',
        name: 'Waste',
        nameAr: 'النفايات',
        category: 'incident',

        // Unconfirmed
        parameterSchema: { StartDate: 'date', EndDate: 'date' }
      }
    ]
  },
  {
    key: 'correctiveActions',
    name: 'Corrective Actions',
    nameAr: 'الإجراءات التصحيحية',
    icon: 'ri-refresh-line',
    color: '#FEB019',
    reports: [
      {
        code: 'CA_OPEN',
        name: 'Corrective Actions — Uncorrected',
        nameAr: 'الإجراءات التصحيحية - غير مصححة',
        category: 'correctiveActions',

        // Confirmed: prebuilt endpoint works
        prebuiltKey: 'openCorrectiveActions',
        parameterSchema: { StartDate: 'date', EndDate: 'date', DepartmentId: 'select' }
      }
    ]
  },
  {
    key: 'chemical',
    name: 'Chemical Data',
    nameAr: 'البيانات الكيميائية',
    icon: 'ri-flask-line',
    color: '#775DD0',
    reports: [
      {
        code: 'CHEM_HAZARD',
        name: 'Hazard Register',
        nameAr: 'سجل المخاطر',
        category: 'chemical'

        // Unconfirmed
      },
      {
        code: 'CHEM_PPE',
        name: 'Personal Protective Equipment',
        nameAr: 'معدات الحماية الشخصية',
        category: 'chemical'

        // Unconfirmed
      }
    ]
  },
  {
    key: 'confinedSpaces',
    name: 'Confined Spaces',
    nameAr: 'الأماكن الضيقة',
    icon: 'ri-door-closed-line',
    color: '#00B4D8',
    reports: [
      {
        code: 'CS_PERMITS',
        name: 'Confined Space Permits',
        nameAr: 'تصاريح الأماكن المغلقة',
        category: 'confinedSpaces'

        // Unconfirmed
      }
    ]
  },
  {
    key: 'contractors',
    name: 'Contractors',
    nameAr: 'المقاولون',
    icon: 'ri-building-2-line',
    color: '#00E396',
    reports: [
      {
        code: 'CON_EVAL',
        name: 'Contractor Evaluations',
        nameAr: 'تقييمات المقاولين',
        category: 'contractors'

        // Unconfirmed
      },
      {
        code: 'CON_PERMITS',
        name: 'Contractor Work Permits',
        nameAr: 'تصاريح عمل المقاول',
        category: 'contractors'

        // Unconfirmed
      }
    ]
  },
  {
    key: 'equipmentSafety',
    name: 'Equipment Safety',
    nameAr: 'سلامة المعدات',
    icon: 'ri-tools-fill',
    color: '#FF6B35',
    reports: [
      {
        code: 'EQ_SAFETY',
        name: 'Equipment Safety Reports',
        nameAr: 'تقارير سلامة المعدات',
        category: 'equipmentSafety'

        // Unconfirmed
      }
    ]
  },
  {
    key: 'hotWork',
    name: 'Hot Work',
    nameAr: 'العمل الساخن',
    icon: 'ri-fire-line',
    color: '#FF4560',
    reports: [
      {
        code: 'HW_PERMIT',
        name: 'Hot Work Permit',
        nameAr: 'تصريح العمل الساخن',
        category: 'hotWork'

        // Unconfirmed
      }
    ]
  },
  {
    key: 'jobSafety',
    name: 'Job Safety Analysis',
    nameAr: 'تحليل السلامة الوظيفية',
    icon: 'ri-search-eye-line',
    color: '#775DD0',
    reports: [
      {
        code: 'JSA_ANALYSIS',
        name: 'Job Safety Analysis',
        nameAr: 'تحليل السلامة الوظيفية',
        category: 'jobSafety'

        // Unconfirmed
      },
      {
        code: 'JSA_WORK',
        name: 'Job Safety Work Analysis',
        nameAr: 'تحليل سلامة العمل',
        category: 'jobSafety'

        // Unconfirmed
      }
    ]
  },
  {
    key: 'loto',
    name: 'Lockout / Tagout (LOTO)',
    nameAr: 'الإغلاق والتعليم (LOTO)',
    icon: 'ri-lock-2-line',
    color: '#FEB019',
    reports: [
      {
        code: 'LOTO_PROC',
        name: 'Lockout / Tagout Procedures',
        nameAr: 'إجراءات الإغلاق والتعليم',
        category: 'loto'

        // Unconfirmed — backend type=25 is ProcessSafety, NOT LOTO
      }
    ]
  },
  {
    key: 'processSafety',
    name: 'Process Safety Management',
    nameAr: 'إدارة سلامة العمليات',
    icon: 'ri-settings-3-line',
    color: '#00B4D8',
    reports: [
      {
        code: 'PSM_REGISTER',
        name: 'Equipment Safety Register',
        nameAr: 'سجل سلامة المعدات',
        category: 'processSafety',
        apiType: 25

        // Confirmed from backend error: type=25 → "ProcessSafety"
        // Backend says "not implemented yet" — keep apiType but engine will get 400
      }
    ]
  },
  {
    key: 'safetyBudget',
    name: 'Safety Budget Reports',
    nameAr: 'تقارير ميزانية السلامة',
    icon: 'ri-money-dollar-circle-line',
    color: '#00E396',
    reports: [
      {
        code: 'BUDGET_EXP',
        name: 'Safety Expenses',
        nameAr: 'مصاريف السلامة',
        category: 'safetyBudget',
        apiType: 0,
        prebuiltKey: 'safetyBudget',
        parameterSchema: { StartDate: 'date', EndDate: 'date' }
      }
    ]
  },
  {
    key: 'audits',
    name: 'Audits',
    nameAr: 'المراجعات',
    icon: 'ri-clipboard-check-line',
    color: '#00E396',
    reports: [
      {
        code: 'AUDIT_SUMMARY',
        name: 'Audit Summary Report',
        nameAr: 'تقرير ملخص المراجعة',
        category: 'audits',
        parameterSchema: { StartDate: 'date', EndDate: 'date', DepartmentId: 'select' }
      },
      {
        code: 'AUDIT_FINDINGS',
        name: 'Audit Findings Report',
        nameAr: 'تقرير مخالفات المراجعة',
        category: 'audits',
        parameterSchema: { StartDate: 'date', EndDate: 'date' }
      }
    ]
  }
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Get a flat list of all report definitions across all categories */
export function getAllReports(): ReportDefinition[] {
  return REPORT_TAXONOMY.flatMap(cat => cat.reports)
}

/** Find a category by its key */
export function getCategoryByKey(key: ReportCategoryKey): ReportCategory | undefined {
  return REPORT_TAXONOMY.find(c => c.key === key)
}

/** Find a report definition by its code */
export function getReportByCode(code: string): ReportDefinition | undefined {
  return getAllReports().find(r => r.code === code)
}

/** Get all reports for a given category */
export function getReportsByCategory(key: ReportCategoryKey): ReportDefinition[] {
  return getCategoryByKey(key)?.reports ?? []
}

/** Get the category that owns a given report code */
export function getCategoryForReport(code: string): ReportCategory | undefined {
  return REPORT_TAXONOMY.find(cat => cat.reports.some(r => r.code === code))
}

/** Get all reports that have a prebuilt endpoint */
export function getPrebuiltReports(): ReportDefinition[] {
  return getAllReports().filter(r => !!r.prebuiltKey)
}
