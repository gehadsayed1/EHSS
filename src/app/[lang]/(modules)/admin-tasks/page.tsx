import { Suspense } from 'react'

import type { Metadata } from 'next'

import DictionaryProvider from '@/contexts/DictionaryContext'
import AdminTaskList from '@/views/smss/admin-tasks/AdminTaskList'
import { getDictionary } from '@/utils/getDictionary'
import { fetchUnifiedTasks } from '@/server/queries/unifiedTaskQueries'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type { UnifiedTaskParams } from '@/types/unified-task.types'
import { parsePage, parsePageSize } from '@/lib/pagination'

type Props = {
  params: Promise<{ lang: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  const dict = await getDictionary(lang as 'ar' | 'en')

  return {
    title: (dict as any)?.adminTasks?.list?.title ?? 'Task Tracking'
  }
}

const AdminTasksPage = async ({ params, searchParams }: Props) => {
  await checkPagePermission(PERMISSIONS.TASKS.VIEW)

  const { lang } = await params
  const dictionary = await getDictionary(lang as 'ar' | 'en')
  const sp = await searchParams

  const serverParams: UnifiedTaskParams = {
    pageNumber: parsePage(sp),
    pageSize: parsePageSize(sp),
    searchKeyword: typeof sp.search === 'string' && sp.search !== '' ? sp.search : undefined,
    sourceTypes: typeof sp.sourceTypes === 'string' && sp.sourceTypes !== '' ? sp.sourceTypes.split(',').map(Number) : undefined,
    statuses: typeof sp.statuses === 'string' && sp.statuses !== '' ? sp.statuses.split(',').map(Number) : undefined,
    userId: typeof sp.userId === 'string' && sp.userId !== '' ? sp.userId : undefined,
    departmentId: typeof sp.departmentId === 'string' && sp.departmentId !== '' ? sp.departmentId : undefined,
    sortBy: (typeof sp.sortBy === 'string' && ['DueDate', 'CreatedAt', 'Title'].includes(sp.sortBy) ? sp.sortBy : 'DueDate') as UnifiedTaskParams['sortBy'],
    sortDescending: typeof sp.sortDesc === 'string' ? sp.sortDesc === 'true' : undefined
  }

  const [initialDataResult] = await Promise.allSettled([
    fetchUnifiedTasks(serverParams)
  ])

  const initialData = initialDataResult.status === 'fulfilled' ? initialDataResult.value : undefined

  if (process.env.NODE_ENV === 'development' && initialDataResult.status === 'rejected') {
    console.warn('Failed to fetch admin tasks:', initialDataResult.reason)
  }

  return (
    <DictionaryProvider dictionary={dictionary}>
      <Suspense fallback={<></>}>
        <AdminTaskList initialData={initialData} />
      </Suspense>
    </DictionaryProvider>
  )
}

export default AdminTasksPage
