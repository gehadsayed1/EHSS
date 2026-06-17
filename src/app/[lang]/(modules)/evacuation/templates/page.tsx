/**
 * Evacuation Templates Admin Page — Server Component (SSR entry point)
 *
 * SSR CONTRACT:
 *   1. Fetches initial template list via serverFetch
 *   2. Passes normalised paginated data to EvacuationTemplatesListTable
 *   3. Client container uses hasHydratedRef to skip first CSR fetch
 *
 * CACHE TAGS:
 *   - CACHE_TAGS.evacuationTemplates → invalidated by create/update/delete/toggle
 */

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import EvacuationTemplatesListTable from '@/views/smss/evacuation/templates/EvacuationTemplatesListTable'
import { fetchEvacuationTemplates } from '@/server/queries/evacuationQueries'
import { getDictionary } from '@/utils/getDictionary'
import { generatePageMetadata } from '@/utils/generatePageMetadata'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = { params: Promise<{ lang: string }> }

export const generateMetadata = ({ params }: Props) =>
  generatePageMetadata(params, 'Evacuation Templates', 'قوالب الإخلاء')

export default async function EvacuationTemplatesPage({ params }: Props) {
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.EVACUATION.VIEW)

  const [dictionaryResult, templatesResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchEvacuationTemplates()
  ])

  // Normalise: API may return flat array or paginated object
  const raw = templatesResult.status === 'fulfilled' ? templatesResult.value : undefined

  const initialData = raw
    ? Array.isArray(raw)
      ? {
          items: raw as any[],
          totalCount: (raw as any[]).length,
          page: 1,
          pageSize: (raw as any[]).length || 10,
          totalPages: 1,
          hasPreviousPage: false,
          hasNextPage: false
        }
      : raw
    : undefined

  if (process.env.NODE_ENV === 'development' && templatesResult.status === 'rejected') {
    console.warn('[EvacuationTemplatesPage] Failed to fetch templates:', templatesResult.reason)
  }

  return (
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <EvacuationTemplatesListTable initialData={initialData as any} />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
