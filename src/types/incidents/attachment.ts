import type { PagedResult } from './paged'

export type IncidentAttachment = {
  id: string
  incidentId: string
  fileName: string
  fileType: string
  fileSize: number
  fileUrl: string
  url?: string
  description: string
  uploadedAt: string
  uploadedById?: string
  uploadedByName: string
  contentType?: string
  filePath?: string
}

export type GetIncidentAttachmentsParams = {
  page?: number
  pageSize?: number
  incidentId: string
}

export type IncidentAttachmentPagedResult = PagedResult<IncidentAttachment>
