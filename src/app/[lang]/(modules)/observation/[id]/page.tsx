import { notFound } from 'next/navigation'

import DictionaryProvider from '@/contexts/DictionaryContext'
import ObservationDetail from '@/views/smss/observation/detail/ObservationDetail'
import { fetchObservationById, fetchObservationAttachments } from '@/server/queries/observationQueries'
import { fetchUsers, fetchDepartments } from '@/server/queries/lookupQueries'
import { getDictionary } from '@/utils/getDictionary'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  params: Promise<{ lang: string; id: string }>
}

export default async function ObservationDetailPage({ params }: Props) {
  const { lang, id } = await params

  await checkPagePermission([PERMISSIONS.OBSERVATIONS.VIEW, PERMISSIONS.OBSERVATIONS.CREATE, PERMISSIONS.OBSERVATIONS.EDIT, PERMISSIONS.OBSERVATIONS.REVIEW, PERMISSIONS.OBSERVATIONS.CLOSE])

  const [dictionary, observationData, attachmentsResult, usersResult, departmentsResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchObservationById(id),
    fetchObservationAttachments(id),
    fetchUsers(),
    fetchDepartments()
  ])

  if (observationData.status === 'rejected') {
    notFound()
  }

  return (
    <DictionaryProvider dictionary={dictionary.status === 'fulfilled' ? dictionary.value : ({} as any)}>
      <ObservationDetail
        initialObservation={observationData.value}
        initialAttachments={attachmentsResult.status === 'fulfilled' ? attachmentsResult.value : []}
        ssrUsers={usersResult.status === 'fulfilled' ? usersResult.value : []}
        ssrDepartments={departmentsResult.status === 'fulfilled' ? departmentsResult.value : []}
      />
    </DictionaryProvider>
  )
}
