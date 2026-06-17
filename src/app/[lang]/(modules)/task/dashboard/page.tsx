import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import TaskDashboard from '@/views/smss/task/TaskDashboard'

const TaskDashboardPage = () => (
  <RouteGuard permission={PERMISSIONS.TASKS.VIEW}>
    <TaskDashboard />
  </RouteGuard>
)

export default TaskDashboardPage
