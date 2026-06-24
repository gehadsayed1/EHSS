import type { ExcelSheet } from '@/components/dashboard/DashboardExcelButton'
import type { CompanyInfo } from '@/server/queries/companyQueries'

export function buildBusinessExcelSheets(company: CompanyInfo | null, locale: string): ExcelSheet[] {
  const field = (en: string, ar: string) => (locale === 'ar' ? ar : en)
  const val = (v: string | number | null | undefined): string => String(v ?? '-')

  const rows: [string, string, string][] = [
    [field('Commercial Register', 'السجل التجاري'), field('CR Number', 'رقم السجل'), val(company?.commercialRegister)],
    [field('Tax Number', 'الرقم الضريبي'), field('Tax Number', 'الرقم الضريبي'), val(company?.taxNumber)],
    [field('Industrial License', 'الرخصة الصناعية'), field('License', 'الرخصة'), val(company?.industrialLicense)],
    [field('Company Name', 'اسم الشركة'), field('Name (EN)', 'الاسم (إنجليزي)'), val(company?.name)],
    [field('Company Name', 'اسم الشركة'), field('Name (AR)', 'الاسم (عربي)'), val(company?.nameAr)],
    [field('Activity', 'النشاط'), field('Activity', 'النشاط'), val(company?.activityName || company?.activityNameAr)],
    [field('Phone', 'الهاتف'), field('Phone', 'الهاتف'), val(company?.phoneNumber || company?.phone)],
    [field('Email', 'البريد الإلكتروني'), field('Email', 'البريد'), val(company?.email)],
    [field('Website', 'الموقع الإلكتروني'), field('Website', 'الموقع'), val(company?.website)],
    [field('City', 'المدينة'), field('City', 'المدينة'), val(locale === 'ar' ? company?.cityNameAr || company?.cityName : company?.cityName || company?.cityNameAr)],
    [field('Region', 'المنطقة'), field('Region', 'المنطقة'), val(locale === 'ar' ? company?.regionNameAr || company?.regionName : company?.regionName || company?.regionNameAr)],
    [field('Address', 'العنوان'), field('Address', 'العنوان'), val(locale === 'ar' ? company?.addressAr || company?.address : company?.address || company?.addressAr)],
    [field('Postal Code', 'الرمز البريدي'), field('Postal Code', 'الرمز البريدي'), val(company?.postalCode)],
    [field('Employees', 'الموظفين'), field('Count', 'العدد'), val(company?.employeeCount ?? company?.totalEmployees)]
  ]

  return [
    {
      name: field('Company Information', 'بيانات الشركة'),
      headers: [field('Category', 'التصنيف'), field('Field', 'الحقل'), field('Value', 'القيمة')],
      rows
    }
  ]
}
