import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

const EP = ENDPOINT_PATHS.task

export async function generateTaskNumber(): Promise<{ number: string }> {
  const response = await axiosInstance.get<{ number: string }>(EP.generateNumber)

  
return response.data
}

export async function getTaskById(id: string) {
  const response = await axiosInstance.get(EP.detail(id))

  
return response.data
}

export async function fetchTasksPagedClient(params: Record<string, any> = {}): Promise<any> {
  const response = await axiosInstance.get(EP.listPaged, { params })
  return response.data
}

export interface MyTaskListItem {
  id: string
  taskNumber: string
  title: string
  titleAr: string
  status: number
  statusName: string
  description: string
  descriptionAr: string
  source: number
  sourceName: string
  assignedToUserId: string | null
  assignedToUserName: string | null
}

export async function fetchMyTasksClient(): Promise<MyTaskListItem[]> {
  const response = await axiosInstance.get<MyTaskListItem[]>(EP.myList)
  return response.data
}

export interface MyMonthlyRatingDTO {
  id: string
  userId: string
  userName: string
  year: number
  month: number
  completedTasksCount: number
  overdueTasksCount: number
  totalTasksCount: number
  rating: number
  ratingName: string
  stars: string
  calculatedAt: string
}

export async function fetchMyRatingsClient(year: number, month: number): Promise<MyMonthlyRatingDTO> {
  const response = await axiosInstance.get<MyMonthlyRatingDTO>(EP.ratings.myList, {
    params: { year, month }
  })
  return response.data
}

export async function fetchMyRatingsClientList(year?: number, month?: number): Promise<MyMonthlyRatingDTO[]> {
  const params: Record<string, number> = {}
  if (year) params.year = year
  if (month) params.month = month
  const response = await axiosInstance.get<MyMonthlyRatingDTO[]>(EP.ratings.list, { params })
  return response.data
}

export async function fetchMyRatingsClientPaged(year?: number, month?: number): Promise<{ items: MyMonthlyRatingDTO[]; totalCount: number }> {
  const params: Record<string, number> = {}
  if (year) params.year = year
  if (month) params.month = month
  const response = await axiosInstance.get(EP.ratings.listPaged, { params })
  return response.data
}
