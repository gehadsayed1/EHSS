import { getDictionary } from '@/utils/getDictionary'
import InspectionDetails from '@/views/smss/module2/inspections/InspectionDetails'
import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

export default async function InspectionDetailsPage({ 
  params 
}: { 
  params: Promise<{ lang: string; id: string }> 
}) {
  const { lang, id } = await params

  await checkPagePermission([PERMISSIONS.INSPECTIONS.VIEW, PERMISSIONS.INSPECTIONS.CREATE, PERMISSIONS.INSPECTIONS.EDIT, PERMISSIONS.INSPECTIONS.APPROVE])
  
  // Server-side fetch dictionary for proper SSR
  const dictionary = await getDictionary(lang as 'ar' | 'en')

  return (
    <DictionaryProvider dictionary={dictionary}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <InspectionDetails id={id} />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
