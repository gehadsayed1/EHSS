/**
 * attachmentService.ts
 *
 * Shared attachment API service for Hazards and Controls.
 *
 * Uses axiosInstance (CSR) for all calls — multipart/form-data uploads
 * cannot go through serverFetch (server-only JSON wrapper).
 *
 * Endpoints:
 *   POST   /Risk/hazards/{hazardId}/attachments
 *   GET    /Risk/hazards/{hazardId}/attachments
 *   DELETE /Risk/hazards/attachments/{attachmentId}
 *
 *   POST   /Risk/controls/{controlId}/attachments
 *   GET    /Risk/controls/{controlId}/attachments
 *   DELETE /Risk/controls/attachments/{attachmentId}
 */

import axiosInstance from '@/libs/axios'

// ─── Types ────────────────────────────────────────────────────────────────────

export type AttachmentSourceType = 'Hazard' | 'Control' | 'Equipment'

export interface Attachment {
  id: string
  sourceType: AttachmentSourceType
  sourceId: string
  fileName: string
  fileUrl: string
  fileType: string
  fileSize: number
  description: string
  descriptionAr: string
  uploadedById: string
  uploadedByName: string
  uploadedAt: string
}

export interface UploadAttachmentPayload {
  file: File
  description?: string
  descriptionAr?: string
}

// ─── Validation constants ─────────────────────────────────────────────────────

/** Maximum file size: 50 MB */
export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024

/** Allowed MIME types mapped from allowed extensions */
export const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.pdf', '.doc', '.docx', '.xls', '.xlsx'] as const

export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
] as const

/**
 * Validate a file before upload.
 * Returns null if valid, or an error key string if invalid.
 * Error keys map to translation keys in t?.hazard?.attachments?.validation.*
 */
export function validateAttachmentFile(file: File): 'fileTooLarge' | 'fileTypeNotAllowed' | null {
  if (file.size > MAX_FILE_SIZE_BYTES) return 'fileTooLarge'

  const ext = '.' + file.name.split('.').pop()?.toLowerCase()
  const mimeAllowed = (ALLOWED_MIME_TYPES as readonly string[]).includes(file.type)
  const extAllowed = (ALLOWED_EXTENSIONS as readonly string[]).includes(ext as any)

  if (!mimeAllowed && !extAllowed) return 'fileTypeNotAllowed'

  return null
}

/**
 * Resolve a fileUrl returned by the API to a fully-qualified URL.
 *
 * The API returns relative paths like "/uploads/risk/controls/xxx.png".
 * Static files are served from the web root (NEXT_PUBLIC_DATABASE_URL),
 * which is one level above the API (NEXT_PUBLIC_API_URL).
 *
 * File base: NEXT_PUBLIC_DATABASE_URL = https://project.demo.uvix10.com/SSMS
 * API base:  NEXT_PUBLIC_API_URL      = https://project.demo.uvix10.com/SSMS/api
 *
 * Absolute URLs (http/https) are returned unchanged.
 */
export function resolveFileUrl(fileUrl: string): string {
  if (!fileUrl) return fileUrl
  if (fileUrl.startsWith('http://') || fileUrl.startsWith('https://')) return fileUrl

  const fileBase = (process.env.NEXT_PUBLIC_DATABASE_URL ?? '').replace(/\/$/, '')

  return `${fileBase}${fileUrl.startsWith('/') ? '' : '/'}${fileUrl}`
}

/**
 * Format file size for display.
 * e.g. 1048576 → "1.0 MB"
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Determine if a file is an image.
 * Handles both MIME types ("image/png") and bare extensions ("png", "jpg").
 */
export function isImageFile(fileName: string, fileType?: string): boolean {
  if (fileType) {
    if (fileType.startsWith('image/')) return true

    // Bare extension from API (e.g. "png", "jpg", "jpeg")
    const ft = fileType.toLowerCase()

    if (ft === 'png' || ft === 'jpg' || ft === 'jpeg') return true
  }

  const ext = fileName.split('.').pop()?.toLowerCase()

  return ext === 'jpg' || ext === 'jpeg' || ext === 'png'
}

/**
 * Get a Remix Icon class name for a file type.
 * Handles both MIME types and bare extensions returned by the API.
 */
export function getFileIcon(fileName: string, fileType?: string): string {
  if (isImageFile(fileName, fileType)) return 'ri-image-line'

  // Check bare extension in fileType first (API returns e.g. "pdf", "docx")
  const ft = fileType?.toLowerCase()

  if (ft === 'pdf') return 'ri-file-pdf-line'
  if (ft === 'doc' || ft === 'docx') return 'ri-file-word-line'
  if (ft === 'xls' || ft === 'xlsx') return 'ri-file-excel-line'

  // Fall back to fileName extension
  const ext = fileName.split('.').pop()?.toLowerCase()

  if (ext === 'pdf') return 'ri-file-pdf-line'
  if (ext === 'doc' || ext === 'docx') return 'ri-file-word-line'
  if (ext === 'xls' || ext === 'xlsx') return 'ri-file-excel-line'

  return 'ri-file-line'
}

// ─── Hazard Attachments ───────────────────────────────────────────────────────

/**
 * GET /Risk/hazards/{hazardId}/attachments
 */
export async function getHazardAttachments(hazardId: string): Promise<Attachment[]> {
  const response = await axiosInstance.get(`/Risk/hazards/${hazardId}/attachments`)
  const items: Attachment[] = Array.isArray(response.data) ? response.data : (response.data?.items ?? [])

  return items.map(a => ({ ...a, fileUrl: resolveFileUrl(a.fileUrl) }))
}

/**
 * POST /Risk/hazards/{hazardId}/attachments
 * multipart/form-data: file, description, descriptionAr
 */
export async function uploadHazardAttachment(hazardId: string, payload: UploadAttachmentPayload): Promise<Attachment> {
  const formData = new FormData()

  formData.append('file', payload.file)
  if (payload.description) formData.append('description', payload.description)
  if (payload.descriptionAr) formData.append('descriptionAr', payload.descriptionAr)

  const response = await axiosInstance.post(`/Risk/hazards/${hazardId}/attachments`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

  const a: Attachment = response.data

  return { ...a, fileUrl: resolveFileUrl(a.fileUrl) }
}

/**
 * DELETE /Risk/hazards/attachments/{attachmentId}
 */
export async function deleteHazardAttachment(attachmentId: string): Promise<void> {
  await axiosInstance.delete(`/Risk/hazards/attachments/${attachmentId}`)
}

// ─── Control Attachments ──────────────────────────────────────────────────────

/**
 * GET /Risk/controls/{controlId}/attachments
 */
export async function getControlAttachments(controlId: string): Promise<Attachment[]> {
  const response = await axiosInstance.get(`/Risk/controls/${controlId}/attachments`)
  const items: Attachment[] = Array.isArray(response.data) ? response.data : (response.data?.items ?? [])

  return items.map(a => ({ ...a, fileUrl: resolveFileUrl(a.fileUrl) }))
}

/**
 * POST /Risk/controls/{controlId}/attachments
 * multipart/form-data: file, description, descriptionAr
 */
export async function uploadControlAttachment(
  controlId: string,
  payload: UploadAttachmentPayload
): Promise<Attachment> {
  const formData = new FormData()

  formData.append('file', payload.file)
  if (payload.description) formData.append('description', payload.description)
  if (payload.descriptionAr) formData.append('descriptionAr', payload.descriptionAr)

  const response = await axiosInstance.post(`/Risk/controls/${controlId}/attachments`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

  const a: Attachment = response.data

  return { ...a, fileUrl: resolveFileUrl(a.fileUrl) }
}

/**
 * DELETE /Risk/controls/attachments/{attachmentId}
 */
export async function deleteControlAttachment(attachmentId: string): Promise<void> {
  await axiosInstance.delete(`/Risk/controls/attachments/${attachmentId}`)
}
