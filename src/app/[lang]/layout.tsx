// Next Imports
import { headers } from 'next/headers'

import { Plus_Jakarta_Sans, Cairo } from 'next/font/google'

import type { Metadata } from 'next'

// MUI Imports
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript'

// Third-party Imports
import 'react-perfect-scrollbar/dist/css/styles.css'

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-plus-jakarta-sans',
  preload: false
})

const cairoFont = Cairo({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-cairo',
  preload: false
})

// Type Imports
import { Toaster } from 'react-hot-toast'

import type { ChildrenType } from '@core/types'
import type { Locale } from '@configs/i18n'

// Component Imports

// HOC Imports
import TranslationWrapper from '@/hocs/TranslationWrapper'

// Config Imports
import { i18n } from '@configs/i18n'

// Util Imports
import { getSystemMode } from '@core/utils/serverHelpers'

// Style Imports
import '@/app/globals.css'

// Generated Icon CSS Imports
import '@assets/iconify-icons/generated-icons.css'

// ─── Route → title map ────────────────────────────────────────────────────────
// Keys are URL path segments (after stripping the lang prefix and UUIDs).
// Checked in order — first match wins.
// Format: [urlPattern, titleEn, titleAr]
const ROUTE_TITLES: [string, string, string][] = [
  // Dashboards
  // PHASE 2: ['dashboards/dashboard', 'Company Dashboard', 'لوحة التحكم الرئيسية'],
    ['dashboards/landing', 'Administrative Dashboard', 'لوحة التحكم الاداري'],
  ['dashboards/executive', 'Executive Dashboard', 'التنفيذيين'],

  // Observation
  ['observation/dashboard', 'Observation Dashboard', 'لوحة تحكم الرصد'],
  ['observation', 'Employee Observations', 'مشاركات العاملين'],

  // Tasks
  ['task/dashboard', 'Task Dashboard', 'لوحة تحكم المهام'],
  ['task', 'Tasks', 'المهام وتقييم الاداء'],

  // Operations Safety — Evacuations
  ['operations-safety/evacuations', 'Evacuation and Emergency', 'الاخلاء والطواريء'],
  ['evacuation/dashboard', 'Evacuation Dashboard', 'لوحة تحكم الإخلاء'],
  ['evacuation/team-assignments', 'Team Assignments', 'تعيينات الفريق'],

  // Operations Safety — Environmental
  ['operations-safety/environmental-cases', 'Environmental Cases', 'البيئة والصحة المهنية'],
  ['environmental/dashboard', 'EHS Dashboard', 'لوحة تحكم البيئة والصحة'],
  ['environmental/templates', 'Case Templates', 'قوالب الحالات'],
  ['environmental/case-types', 'Case Types', 'أنواع الحالات'],

  // Operations Safety — Equipment
  ['operations-safety/equipment/dashboard', 'Equipment Dashboard', 'لوحة تحكم المعدات'],
  ['operations-safety/equipment/inspections', 'Equipment Inspections', 'فحوصات المعدات'],
  ['operations-safety/equipment/ppms', 'PPMs', 'الصيانة الوقائية'],
  ['operations-safety/equipment/calibrations', 'Calibrations', 'المعايرات'],
  ['operations-safety/equipment', 'Equipment', 'المعدات والالات'],

  // Operations Safety — Inspections
  ['operations-safety/inspections-statistics', 'Inspection Statistics', 'إحصائيات الفحص'],
  ['operations-safety/corrective-lists', 'Corrective Lists', 'قوائم التصحيح'],
  ['operations-safety/inspections', 'Inspections', 'الفحوصات'],
  ['inspection-templates', 'Inspection Templates', 'قوالب الفحص'],
  ['inspection-types', 'Inspection Types', 'أنواع الفحص'],
  ['inspection-checklists', 'Inspection Checklists', 'قوائم الفحص'],

  // Operations Safety — Audits
  ['operations-safety/audits/settings', 'Audit Types', 'أنواع التدقيق'],
  ['operations-safety/audits/templates', 'Audit Templates', 'قوالب التدقيق'],
  ['operations-safety/audits/findings', 'Audit Findings', 'نتائج التدقيق'],
  ['operations-safety/audits/my-findings', 'My Findings', 'نتائجي'],
  ['operations-safety/audits', 'Audits', 'التدقيق'],

  // Operations Safety — Work Permits
  ['operations-safety/work-permits', 'Work Permits', 'تصاريح العمل'],
  ['work-permits/templates', 'Work Permit Templates', 'قوالب تصاريح العمل'],
  ['work-permits/types', 'Work Permit Types', 'أنواع تصاريح العمل'],

  // Incidents
  ['incidents/dashboard', 'Incidents Dashboard', 'لوحة تحكم الحوادث'],
  ['incidents/actions', 'Corrective Actions', 'الإجراءات التصحيحية'],
  ['incidents', 'Incidents', 'الحوادث'],

  // Risk Management
  ['risk-management/risk-listing', 'Risks', 'المخاطر'],
  ['risk-management/job-risk-analysis', 'Job Safety Analysis', 'تحليل سلامة العمل'],
  ['risk-management/hazard-identification', 'Hazard Identification', 'تحديد المخاطر'],
  ['risk-management/controls-management', 'Controls Management', 'إدارة الضوابط'],
  ['risk-management/statistics', 'Risk Statistics', 'إحصائيات المخاطر'],

  // Training
  ['training/dashboard', 'Training Dashboard', 'التدريب'],
  ['training/programs', 'Training Programs', 'برامج التدريب'],
  ['training/plans', 'Training Plans', 'خطط التدريب'],
  ['training/sessions', 'Training Sessions', 'جلسات التدريب'],
  ['training/certificates', 'Certificates', 'الشهادات'],
  ['training/employees', 'Training Record', 'سجل التدريب'],

  // Reports
  ['reports/dashboard', 'Reports Dashboard', 'لوحة تحكم التقارير'],
  ['reports/generate', 'Generate Report', 'إنشاء تقرير'],
  ['reports/reports-list', 'Reports List', 'التقارير'],
  ['reports/templates', 'Report Templates', 'قوالب التقارير'],
  ['reports/schedules', 'Report Schedules', 'جداول التقارير'],
  ['reports/kpis', 'KPIs', 'مؤشرات الأداء'],
  ['reports/prebuilt', 'Prebuilt Reports', 'التقارير الجاهزة'],

  // First Aid
  ['first-aid/dashboard', 'First Aid Dashboard', 'لوحة تحكم الإسعافات'],
  ['first-aid/boxes', 'First Aid Boxes', 'الاسعافات الاولية'],
  ['first-aid/alerts', 'First Aid Alerts', 'تنبيهات الإسعافات'],

  // Document Library
  ['document-library/categories', 'Document Categories', 'تصنيفات المستندات'],
  ['document-library/dashboard', 'Document Dashboard', 'لوحة تحكم المستندات'],
  ['document-library', 'Document Library', 'المكتبة'],

  // Master Data
  ['master-data-compliance-management/company-info', 'Company Profile', 'بيانات الشركة وعلاقاتها'],
  ['master-data-compliance-management/employees', 'Employees', 'الموظفون'],
  ['master-data-compliance-management/departments-sites', 'Departments & Sites', 'الأقسام والمواقع'],
  ['master-data-compliance-management/users-permissions', 'Users & Permissions', 'المستخدمون والصلاحيات'],
  ['master-data-compliance-management/licenses', 'Licenses', 'التراخيص'],
  ['master-data-compliance-management/contracts', 'Contracts', 'العقود'],
  ['master-data-compliance-management/external-entities', 'External Entities', 'الجهات الخارجية'],
  ['master-data-compliance-management', 'Master Data', 'البيانات الرئيسية'],

  // Lookups
  ['lookups/statistics', 'Lookup Statistics', 'إحصائيات البيانات المرجعية'],
  ['lookups', 'Lookups', 'البيانات المرجعية'],

  // Audit Logs
  ['audit-logs/dashboard', 'Audit Logs Dashboard', 'لوحة تحكم سجلات التدقيق'],
  ['audit-logs/list', 'Activity Logs', 'سجلات النشاط'],

  // NIOSH
  ['niosh', 'NIOSH Analysis', 'تحليل سلامة الرفع'],

  // Admin Tasks
  ['admin-tasks', 'Task Tracking', 'تتبع المهام'],
  ['dashboards/business', 'Main Dashboard', 'الرئيسية'],

  // Notifications
  ['notifications', 'Notifications', 'الإشعارات'],
  ['notifications/compose', 'Send Notification', 'إرسال تنبيه'],
  ['notifications/preferences', 'Notification Preferences', 'إعدادات التنبيهات']
]

const APP_NAME = 'SSMS'

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await props.params
  const isAr = lang === 'ar'

  // Read the current pathname from request headers
  const headersList = await headers()
  const pathname = headersList.get('x-pathname') ?? headersList.get('x-invoke-path') ?? ''

  // Strip the lang prefix (e.g. /ar/ or /en/) and trailing slashes
  const stripped = pathname.replace(/^\/(ar|en)\//, '').replace(/\/$/, '')

  // Find the first matching route — strip UUIDs before matching
  const normalized = stripped.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '[id]')

  let titleEn = 'SSMS'
  let titleAr = 'SSMS'

  for (const [pattern, en, ar] of ROUTE_TITLES) {
    if (normalized.startsWith(pattern) || normalized.includes(pattern)) {
      titleEn = en
      titleAr = ar
      break
    }
  }

  const title = isAr ? titleAr : titleEn
  const fullTitle = title === APP_NAME ? APP_NAME : `${title} | ${APP_NAME}`

  return {
    title: fullTitle,
    description: isAr ? `${titleAr} - نظام إدارة السلامة والأمن` : `${titleEn} - Safety & Security Management System`,
    icons: {
      icon: [{ url: '/images/icons/favicon.png', type: 'image/png', sizes: '55x55' }]
    },
    openGraph: {
      title: fullTitle,
      locale: isAr ? 'ar_SA' : 'en_US',
      siteName: APP_NAME
    }
  }
}

const RootLayout = async (props: ChildrenType & { params: Promise<{ lang: string }> }) => {
  const params = await props.params

  const { children } = props

  // Type guard to ensure lang is a valid Locale
  const lang: Locale = i18n.locales.includes(params.lang as Locale) ? (params.lang as Locale) : i18n.defaultLocale

  // Vars
  const headersList = await headers()
  const systemMode = await getSystemMode()
  const direction = i18n.langDirection[lang]

  return (
    <TranslationWrapper headersList={headersList} lang={lang}>
      <html
        id='__next'
        lang={lang}
        dir={direction}
        suppressHydrationWarning
        className={`${plusJakartaSans.variable} ${cairoFont.variable}`}
      >
        <body className='flex is-full min-bs-full flex-auto flex-col' suppressHydrationWarning>
          <InitColorSchemeScript attribute='data' defaultMode={systemMode} />

          {children}
          <Toaster
            position='bottom-right'
            toastOptions={{
              duration: 2000,
              style: {
                background: '#333',
                color: '#fff',
                borderRadius: '8px',

                padding: '16px'
              },

              success: {
                style: {
                  background: 'green'
                }
              },

              error: {
                style: {
                  background: 'red'
                }
              }
            }}
          />
        </body>
      </html>
    </TranslationWrapper>
  )
}

export default RootLayout
