import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import PermitDetail from '@/views/smss/module2/confined-spaces/detail/PermitDetail'
import { fetchConfinedSpacePermitById } from '@/server/queries/confinedSpacesQueries'
import { getDictionary } from '@/utils/getDictionary'

type Props = {
  params: Promise<{ lang: string; id: string }>
}

export default async function ConfinedSpaceDetailPage({ params }: Props) {
  const { lang, id } = await params

  const [dictionary, permitData] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchConfinedSpacePermitById(id)
  ])

  if (permitData.status === 'rejected') {
    return (
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <div style={{ padding: 32, textAlign: 'center' }}>
          <p>{lang === 'ar' ? 'تعذر تحميل بيانات التصريح' : 'Failed to load permit data'}</p>
        </div>
      </LocaleProvider>
    )
  }

  return (
    <DictionaryProvider dictionary={dictionary.status === 'fulfilled' ? dictionary.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <PermitDetail initialPermit={permitData.value} />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
