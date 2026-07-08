import { notFound } from 'next/navigation'

import DictionaryProvider from '@/contexts/DictionaryContext'
import TaskDetail from '@/views/smss/task/detail/TaskDetail'
import { fetchTaskById, fetchTaskAttachments } from '@/server/queries/taskQueries'
import { fetchUsers, fetchDepartments } from '@/server/queries/lookupQueries'
import { getDictionary } from '@/utils/getDictionary'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  params: Promise<{ lang: string; id: string }>
}

export default async function TaskDetailPage({ params }: Props) {
  const { lang, id } = await params

  await checkPagePermission([PERMISSIONS.TASKS.VIEW, PERMISSIONS.TASKS.CREATE, PERMISSIONS.TASKS.EDIT, PERMISSIONS.TASKS.COMPLETE, PERMISSIONS.TASKS.APPROVE, PERMISSIONS.TASKS.REASSIGN])

  const [dictionary, taskData, attachmentsResult, usersResult, departmentsResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchTaskById(id),
    fetchTaskAttachments(id),
    fetchUsers(),
    fetchDepartments()
  ])

  if (taskData.status === 'rejected') {
    notFound()
  }

  return (
    <DictionaryProvider dictionary={dictionary.status === 'fulfilled' ? dictionary.value : ({} as any)}>
      <TaskDetail
        initialTask={taskData.value}
        initialAttachments={attachmentsResult.status === 'fulfilled' ? attachmentsResult.value : []}
        ssrUsers={usersResult.status === 'fulfilled' ? usersResult.value : []}
        ssrDepartments={departmentsResult.status === 'fulfilled' ? departmentsResult.value : []}
      />
    </DictionaryProvider>
  )
}
