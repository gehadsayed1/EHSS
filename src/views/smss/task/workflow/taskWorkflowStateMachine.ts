import { TaskStatus } from '../constants/taskConstants'
import type { TaskListItemDTO } from '@/server/queries/taskQueries'

export type WorkflowAction = 'review' | 'complete' | 'approve'
export type ActionState = 'completed' | 'enabled' | 'disabled'

export const WORKFLOW_ORDER: WorkflowAction[] = ['review', 'complete', 'approve']

function isActionCompleted(action: WorkflowAction, task: TaskListItemDTO, status: TaskStatus): boolean {
  switch (action) {
    case 'review':
      return !!task.assignedToUserId || status > TaskStatus.InProgress
    case 'complete':
      return !!task.completedAt || status >= TaskStatus.Completed
    case 'approve':
      return !!task.approvedAt || status >= TaskStatus.Approved
  }
}

function getRequiredStatus(action: WorkflowAction): TaskStatus {
  switch (action) {
    case 'review': return TaskStatus.InProgress
    case 'complete': return TaskStatus.InProgress
    case 'approve': return TaskStatus.Completed
  }
}

export function getActionState(
  action: WorkflowAction,
  task: TaskListItemDTO,
  isAdmin: boolean = false
): ActionState {
  const status = task.status as TaskStatus
  const completed = isActionCompleted(action, task, status)

  if (completed) return 'completed'

  if (isAdmin) return 'enabled'

  if (action === 'review' && !!task.assignedToUserId) return 'disabled'

  const enabled = status === getRequiredStatus(action)

  if (enabled) return 'enabled'

  return 'disabled'
}

export function getCurrentAction(task: TaskListItemDTO): WorkflowAction | null {
  const status = task.status as TaskStatus

  for (const action of WORKFLOW_ORDER) {
    const completed = isActionCompleted(action, task, status)
    const atCorrectStatus = status === getRequiredStatus(action)

    if (atCorrectStatus && !completed) {
      return action
    }
  }

  
return null
}
