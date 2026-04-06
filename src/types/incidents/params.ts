export type GetIncidentsParams = {
  page: number
  pageSize: number
  searchTerm?: string
  status?: string
  type?: string
  from?: string
  to?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}
