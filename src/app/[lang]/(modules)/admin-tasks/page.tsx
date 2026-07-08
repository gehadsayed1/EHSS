import { Suspense } from 'react'

import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { getServerSession } from 'next-auth'

import { authOptions } from '@/libs/auth'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import DictionaryProvider from '@/contexts/DictionaryContext'
import AdminTaskList from '@/views/smss/admin-tasks/AdminTaskList'
import { getDictionary } from '@/utils/getDictionary'
import { fetchUnifiedTasks } from '@/server/queries/unifiedTaskQueries'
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
  const { lang } = await params
  const dictionary = await getDictionary(lang as 'ar' | 'en')
  const sp = await searchParams
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    redirect('/login')
  }

  await checkPagePermission(['Tasks.View', 'Tasks.Create', 'Tasks.Edit', 'Tasks.Complete', 'Tasks.Approve', 'Tasks.Reassign'])

  const userRoles = (session.user.roles ?? []) as string[]
  const isAdminUser = userRoles.includes('Admin')

  const explicitUserId = typeof sp.userId === 'string' && sp.userId !== '' ? sp.userId : undefined

  const serverParams: UnifiedTaskParams = {
    pageNumber: parsePage(sp),
    pageSize: parsePageSize(sp),
    searchKeyword: typeof sp.search === 'string' && sp.search !== '' ? sp.search : undefined,
    sourceTypes: typeof sp.sourceTypes === 'string' && sp.sourceTypes !== '' ? sp.sourceTypes.split(',').map(Number) : undefined,
    statuses: typeof sp.statuses === 'string' && sp.statuses !== '' ? sp.statuses.split(',').map(Number) : undefined,
    userId: isAdminUser ? explicitUserId : session.user.id,
    departmentId: typeof sp.departmentId === 'string' && sp.departmentId !== '' ? sp.departmentId : undefined,
    sortBy: (typeof sp.sortBy === 'string' && ['DueDate', 'CreatedAt', 'Title'].includes(sp.sortBy) ? sp.sortBy : 'DueDate') as UnifiedTaskParams['sortBy'],
    sortDescending: typeof sp.sortDesc === 'string' ? sp.sortDesc === 'true' : undefined,
    dueDateFrom: typeof sp.dateFrom === 'string' && sp.dateFrom !== '' ? sp.dateFrom : undefined,
    dueDateTo: typeof sp.dateTo === 'string' && sp.dateTo !== '' ? sp.dateTo : undefined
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
        <AdminTaskList initialData={initialData} sessionUserId={session.user.id} isAdminUser={isAdminUser} />
      </Suspense>
    </DictionaryProvider>
  )
}

export default AdminTasksPage
