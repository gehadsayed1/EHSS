import DictionaryProvider from '@/contexts/DictionaryContext'
import MyRatings from '@/views/smss/task/ratings/MyRatings'
import { fetchMyRatings } from '@/server/queries/taskQueries'
import { getDictionary } from '@/utils/getDictionary'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  params: Promise<{ lang: string }>
}

export default async function TaskRatingsPage({ params }: Props) {
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.TASKS.VIEW)
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1

  const [dictionaryResult, ratingsResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchMyRatings({ year: currentYear, month: currentMonth })
  ])

  return (
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <MyRatings initialRating={ratingsResult.status === 'fulfilled' ? ratingsResult.value : null} />
    </DictionaryProvider>
  )
}
