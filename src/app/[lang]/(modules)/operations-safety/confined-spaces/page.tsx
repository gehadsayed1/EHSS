import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import ConfinedSpacesList from '@/views/smss/module2/confined-spaces/list/ConfinedSpacesList'
import { fetchConfinedSpacePermits, fetchConfinedSpaceTemplates } from '@/server/queries/confinedSpacesQueries'
import { fetchUsers } from '@/server/queries/lookupQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import { getDictionary } from '@/utils/getDictionary'
import type { ConfinedSpacePermitParams } from '@/server/queries/confinedSpacesQueries'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
  params: Promise<{ lang: string }>
}

export default async function ConfinedSpacesPage({ searchParams, params }: Props) {
  const sp = await searchParams
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.CONFINED_SPACES.VIEW)

  const queryParams: ConfinedSpacePermitParams = {
    Page: parsePage(sp),
    PageSize: parsePageSize(sp),
    SearchTerm: typeof sp.SearchTerm === 'string' ? sp.SearchTerm : undefined,
    status: typeof sp.status === 'string' ? sp.status : undefined,
    from: typeof sp.from === 'string' ? sp.from : undefined,
    to: typeof sp.to === 'string' ? sp.to : undefined
  }

  const [dictionaryResult, permitsResult, templatesResult, usersResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchConfinedSpacePermits(queryParams),
    fetchConfinedSpaceTemplates(),
    fetchUsers()
  ])

  const initialPermits = permitsResult.status === 'fulfilled' ? permitsResult.value : undefined
  const initialTemplates = templatesResult.status === 'fulfilled' ? templatesResult.value : []

  return (
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <ConfinedSpacesList
          initialPermits={initialPermits}
          initialTemplates={initialTemplates}
          ssrUsers={usersResult.status === 'fulfilled' ? usersResult.value : []}
        />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
