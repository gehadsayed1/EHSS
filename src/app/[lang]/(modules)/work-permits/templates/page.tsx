import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import WorkPermitsTemplates from '@/views/smss/module2/work-permits-settings/work-permits-templates/WorkPermitsTemplates'
import { fetchWorkPermitTemplatesPaged } from '@/server/queries/workPermitsQueries'
import { getDictionary } from '@/utils/getDictionary'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = { params: Promise<{ lang: string }> }

const WorkPermitsTemplatesPage = async ({ params }: Props) => {
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.PERMITS.VIEW)

  const [dictionaryResult, templatesResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchWorkPermitTemplatesPaged()
  ])

  const raw = templatesResult.status === 'fulfilled' ? templatesResult.value : undefined

  const normalizedData = raw
    ? Array.isArray(raw)
      ? { items: raw as any[], totalCount: raw.length, page: 1, pageSize: raw.length || 10, totalPages: 1, hasPreviousPage: false, hasNextPage: false }
      : raw as any
    : undefined

  return (
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <WorkPermitsTemplates initialData={normalizedData} />
      </LocaleProvider>
    </DictionaryProvider>
  )
}

export default WorkPermitsTemplatesPage
