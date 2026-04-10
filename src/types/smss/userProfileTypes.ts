export type TasksType = {
  id: number
  title: string
  subtitle: string
  leader: string
  avatar?: string
  avatarGroup: string[]
  status: number // 0 = Pending | 1 = In Progress | 2 = Completed
  actions?: string
}
