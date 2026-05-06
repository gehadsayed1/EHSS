import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { SessionAttachment } from '@/types/training'

function mapAttachmentRow(raw: unknown): SessionAttachment | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const id = r.id ?? r.Id
  if (id == null || String(id) === '') return null

  const uploadedAt =
    (r.uploadedAt ?? r.UploadedAt ?? r.uploadDate ?? r.UploadDate ?? r.createdAt ?? r.CreatedAt) as string | undefined
  const createdAt = (r.createdAt ?? r.CreatedAt) as string | undefined

  return {
    id: String(id),
    fileName: (r.fileName ?? r.FileName) as string | undefined,
    name: (r.name ?? r.Name) as string | undefined,
    description: (r.description ?? r.Description) as string | null | undefined,
    fileUrl: (r.fileUrl ?? r.FileUrl) as string | undefined,
    uploadedAt,
    createdAt
  }
}

export const listSessionAttachments = async (sessionId: string): Promise<SessionAttachment[]> => {
  const { data } = await axiosInstance.get(ENDPOINT_PATHS.training.sessions.attachments(sessionId))
  const rows: unknown[] = Array.isArray(data) ? data : data?.items && Array.isArray(data.items) ? data.items : []

  return rows.map(mapAttachmentRow).filter((x): x is SessionAttachment => x != null)
}

/** POST /Training/sessions/{sessionId}/attachments — multipart: `file`, `description` (Swagger). */
export const uploadSessionAttachment = async (sessionId: string, file: File, description?: string) => {
  const fd = new FormData()
  fd.append('file', file)
  fd.append('description', description?.trim() ?? '')
  return axiosInstance.post(ENDPOINT_PATHS.training.sessions.attachments(sessionId), fd)
}

export const deleteSessionAttachment = async (attachmentId: string) => {
  await axiosInstance.delete(ENDPOINT_PATHS.training.sessionAttachments.byId(attachmentId))
}

export const downloadSessionAttachmentUrl = (attachmentId: string) =>
  ENDPOINT_PATHS.training.sessionAttachments.download(attachmentId)
