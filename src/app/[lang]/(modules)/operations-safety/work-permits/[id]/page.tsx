import { notFound } from 'next/navigation'

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import WorkPermitDetail from '@/views/smss/module2/work-permits/detail/WorkPermitDetail'
import { fetchWorkPermitById } from '@/server/queries/workPermitsQueries'
import { fetchUsers, fetchDepartments, fetchSites } from '@/server/queries/lookupQueries'
import { getDictionary } from '@/utils/getDictionary'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  params: Promise<{ lang: string; id: string }>
}

export default async function WorkPermitDetailPage({ params }: Props) {
  const { lang, id } = await params

  await checkPagePermission([PERMISSIONS.PERMITS.VIEW, PERMISSIONS.PERMITS.CREATE, PERMISSIONS.PERMITS.EDIT, PERMISSIONS.PERMITS.APPROVE, PERMISSIONS.PERMITS.CLOSE])

  const [dictionary, permitData, usersResult, departmentsResult, sitesResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchWorkPermitById(id),
    fetchUsers(),
    fetchDepartments(),
    fetchSites()
  ])

  if (permitData.status === 'rejected') {
    notFound()
  }

  return (
    <DictionaryProvider dictionary={dictionary.status === 'fulfilled' ? dictionary.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <WorkPermitDetail
          initialPermit={permitData.value}
          ssrUsers={usersResult.status === 'fulfilled' ? usersResult.value : []}
          ssrSites={sitesResult.status === 'fulfilled' ? sitesResult.value : []}
          ssrDepartments={departmentsResult.status === 'fulfilled' ? departmentsResult.value : []}
        />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
