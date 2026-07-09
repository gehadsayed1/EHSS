import { notFound } from 'next/navigation'

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import PermitDetail from '@/views/smss/module2/confined-spaces/detail/PermitDetail'
import { fetchConfinedSpacePermitById } from '@/server/queries/confinedSpacesQueries'
import { fetchUsers, fetchDepartments } from '@/server/queries/lookupQueries'
import { getDictionary } from '@/utils/getDictionary'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  params: Promise<{ lang: string; id: string }>
}

export default async function ConfinedSpaceDetailPage({ params }: Props) {
  const { lang, id } = await params

  await checkPagePermission([PERMISSIONS.CONFINED_SPACES.VIEW, PERMISSIONS.CONFINED_SPACES.CREATE, PERMISSIONS.CONFINED_SPACES.APPROVE, PERMISSIONS.CONFINED_SPACES.CLOSE])

  const [dictionary, permitData, usersResult, departmentsResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchConfinedSpacePermitById(id),
    fetchUsers(),
    fetchDepartments()
  ])

  if (permitData.status === 'rejected') {
    notFound()
  }

  return (
    <DictionaryProvider dictionary={dictionary.status === 'fulfilled' ? dictionary.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <PermitDetail
          initialPermit={permitData.value}
          ssrUsers={usersResult.status === 'fulfilled' ? usersResult.value : []}
          ssrDepartments={departmentsResult.status === 'fulfilled' ? departmentsResult.value : []}
        />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
