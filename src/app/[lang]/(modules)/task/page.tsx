import DictionaryProvider from '@/contexts/DictionaryContext'
import TaskList from '@/views/smss/task/list/TaskList'
import { fetchTasksPaged } from '@/server/queries/taskQueries'
import { fetchDepartments, fetchSites } from '@/server/queries/lookupQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import { getDictionary } from '@/utils/getDictionary'
import type { TaskParams } from '@/server/queries/taskQueries'

import { redirectActionOnlyUser } from '@/features/permissions/utils/redirectActionOnlyUser'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
  params: Promise<{ lang: string }>
}

export default async function TaskListPage({ searchParams, params }: Props) {
  const sp = await searchParams
  const { lang } = await params

  await redirectActionOnlyUser('Tasks', [6], lang)

  const queryParams: TaskParams = {
    Page: parsePage(sp),
    PageSize: parsePageSize(sp),
    SearchTerm: typeof sp.SearchTerm === 'string' ? sp.SearchTerm : undefined,
    status: typeof sp.status === 'string' ? sp.status : undefined,
    source: typeof sp.source === 'string' ? sp.source : undefined,
    from: typeof sp.from === 'string' ? sp.from : undefined,
    to: typeof sp.to === 'string' ? sp.to : undefined
  }

  const [dictionaryResult, tasksResult, departmentsResult, sitesResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchTasksPaged(queryParams),
    fetchDepartments(),
    fetchSites()
  ])

  const initialTasks = tasksResult.status === 'fulfilled' ? tasksResult.value : undefined

  return (
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <TaskList
        initialTasks={initialTasks}
        ssrDepartments={departmentsResult.status === 'fulfilled' ? departmentsResult.value : []}
        ssrSites={sitesResult.status === 'fulfilled' ? sitesResult.value : []}
      />
    </DictionaryProvider>
  )
}
