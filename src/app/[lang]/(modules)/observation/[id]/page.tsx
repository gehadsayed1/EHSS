import { notFound } from 'next/navigation'

import DictionaryProvider from '@/contexts/DictionaryContext'
import ObservationDetail from '@/views/smss/observation/detail/ObservationDetail'
import { fetchObservationById } from '@/server/queries/observationQueries'
import { fetchUsers, fetchDepartments } from '@/server/queries/lookupQueries'
import { getDictionary } from '@/utils/getDictionary'

type Props = {
  params: Promise<{ lang: string; id: string }>
}

export default async function ObservationDetailPage({ params }: Props) {
  const { lang, id } = await params

  const [dictionary, observationData, usersResult, departmentsResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchObservationById(id),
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
        ssrUsers={usersResult.status === 'fulfilled' ? usersResult.value : []}
        ssrDepartments={departmentsResult.status === 'fulfilled' ? departmentsResult.value : []}
      />
    </DictionaryProvider>
  )
}
