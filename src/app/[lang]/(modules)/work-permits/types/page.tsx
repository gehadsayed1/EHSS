import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import WorkPermitsTypes from '@/views/smss/module2/work-permits-settings/work-permits-types/WorkPermitsTypes'
import { fetchWorkPermitTypes } from '@/server/queries/workPermitsQueries'
import { getDictionary } from '@/utils/getDictionary'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = { params: Promise<{ lang: string }> }

const WorkPermitsTypesPage = async ({ params }: Props) => {
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.PERMITS.VIEW)

  const [dictionaryResult, typesResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchWorkPermitTypes()
  ])

  const raw = typesResult.status === 'fulfilled' ? typesResult.value : undefined

  const normalizedData = raw
    ? { items: raw as any[], totalCount: raw.length, page: 1, pageSize: raw.length || 10, totalPages: 1, hasPreviousPage: false, hasNextPage: false }
    : undefined

  return (
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <WorkPermitsTypes initialData={normalizedData} />
      </LocaleProvider>
    </DictionaryProvider>
  )
}

export default WorkPermitsTypesPage
