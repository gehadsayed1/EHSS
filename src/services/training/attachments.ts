import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { SessionAttachment } from '@/types/training'

export const listSessionAttachments = async (sessionId: string): Promise<SessionAttachment[]> => {
  const { data } = await axiosInstance.get(ENDPOINT_PATHS.training.sessions.attachments(sessionId))
  if (Array.isArray(data)) return data
  if (data?.items && Array.isArray(data.items)) return data.items
  return []
}

export const uploadSessionAttachment = async (sessionId: string, file: File) => {
  const fd = new FormData()
  fd.append('file', file)
  return axiosInstance.post(ENDPOINT_PATHS.training.sessions.attachments(sessionId), fd, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export const deleteSessionAttachment = async (attachmentId: string) => {
  await axiosInstance.delete(ENDPOINT_PATHS.training.sessionAttachments.byId(attachmentId))
}

export const downloadSessionAttachmentUrl = (attachmentId: string) =>
  ENDPOINT_PATHS.training.sessionAttachments.download(attachmentId)
