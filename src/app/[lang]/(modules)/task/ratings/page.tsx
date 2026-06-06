import DictionaryProvider from '@/contexts/DictionaryContext'
import MyRatings from '@/views/smss/task/ratings/MyRatings'
import { fetchMyRatings } from '@/server/queries/taskQueries'
import { getDictionary } from '@/utils/getDictionary'

type Props = {
  params: Promise<{ lang: string }>
}

export default async function TaskRatingsPage({ params }: Props) {
  const { lang } = await params

  const [dictionaryResult, ratingsResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchMyRatings()
  ])

  return (
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <MyRatings initialRatings={ratingsResult.status === 'fulfilled' ? ratingsResult.value : []} />
    </DictionaryProvider>
  )
}
