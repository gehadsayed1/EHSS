import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'

import type {
  DocumentCategory,
  CreateCategoryPayload,
  UpdateCategoryPayload,
  LibraryStatistics,
  LibraryDocument,
  UploadDocumentPayload,
  UpdateDocumentPayload,
  LibraryPickerSearchPayload,
  LibraryPickerResult,
  TrackDocumentPayload
} from '@/types/smss/documentLibraryTypes'

export const getCategoriesTree = async (): Promise<DocumentCategory[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.documentLibrary.categories.tree)

    return response.data
  } catch (error: any) {
    throw error
  }
}

export const createCategory = async (payload: CreateCategoryPayload): Promise<DocumentCategory> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.documentLibrary.categories.base, payload)

  return response.data
}

export const updateCategory = async (id: string, payload: UpdateCategoryPayload): Promise<DocumentCategory> => {
  const response = await axiosInstance.put(ENDPOINT_PATHS.documentLibrary.categories.byId(id), { ...payload, id })

  return response.data
}

export const deleteCategory = async (id: string): Promise<void> => {
  await axiosInstance.delete(ENDPOINT_PATHS.documentLibrary.categories.byId(id))
}

export const getLibraryStatistics = async (): Promise<LibraryStatistics> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.documentLibrary.statistics)

  return response.data
}

export const getDocuments = async (): Promise<LibraryDocument[]> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.documentLibrary.documents.base)

  return response.data
}

export const uploadDocument = async (
  payload: UploadDocumentPayload,
  onUploadProgress?: (percent: number) => void
): Promise<LibraryDocument> => {
  const form = new FormData()

  form.append('File', payload.file)
  form.append('categoryId', payload.categoryId)
  form.append('description', payload.description)
  payload.tags.forEach((tag, i) => form.append(`tags[${i}]`, tag))

  const response = await axiosInstance.post(ENDPOINT_PATHS.documentLibrary.documents.base, form, {
    headers: { 'Content-Type': undefined },
    timeout: 300000, // 5 minutes for large files
    onUploadProgress: event => {
      if (onUploadProgress && event.total) {
        onUploadProgress(Math.round((event.loaded * 100) / event.total))
      }
    }
  })

  return response.data
}

export const updateDocument = async (id: string, payload: UpdateDocumentPayload): Promise<LibraryDocument> => {
  const response = await axiosInstance.put(ENDPOINT_PATHS.documentLibrary.documents.byId(id), { ...payload, id })

  return response.data
}

export const deleteDocument = async (id: string): Promise<void> => {
  await axiosInstance.delete(ENDPOINT_PATHS.documentLibrary.documents.byId(id))
}

export const getDocumentDownloadUrl = (id: string): string => {
  return `${process.env.NEXT_PUBLIC_API_URL ?? ''}${ENDPOINT_PATHS.documentLibrary.documents.download(id)}`
}

const MIME_TO_EXT: Record<string, string> = {
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'application/vnd.ms-excel': '.xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
  'application/vnd.ms-powerpoint': '.ppt',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
  'application/zip': '.zip',
  'application/x-zip-compressed': '.zip',
  'application/x-rar-compressed': '.rar',
  'application/vnd.rar': '.rar',
  'application/x-7z-compressed': '.7z',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'video/mp4': '.mp4',
  'video/quicktime': '.mov',
  'text/plain': '.txt',
  'text/csv': '.csv'
}

export const downloadDocumentAsBlob = async (
  id: string,
  fallbackFileName?: string,
  onDownloadProgress?: (percent: number) => void
): Promise<{ blob: Blob; filename: string }> => {
  let response

  try {
    response = await axiosInstance.get(ENDPOINT_PATHS.documentLibrary.documents.download(id), {
      responseType: 'blob',
      timeout: 300000, // 5 minutes for large files
      headers: { Accept: '*/*' },
      onDownloadProgress: event => {
        if (onDownloadProgress && event.total) {
          onDownloadProgress(Math.round((event.loaded * 100) / event.total))
        }
      }
    })
  } catch (err: any) {
    // Extract real error message from the blob error body
    const errBlob: Blob | undefined = err?.response?.data

    if (errBlob instanceof Blob) {
      try {
        const text = await errBlob.text()
        const json = JSON.parse(text)
        
        throw new Error(json.message || json.title || `Server error ${err.response?.status}`)
      } catch (parseErr: any) {
        if (parseErr !== err) throw parseErr
      }
    }

    throw err
  }

  const contentType: string = String(response.headers['content-type'] ?? '').split(';')[0].trim()

  if (contentType === 'application/json') {
    const text = await (response.data as Blob).text()
    const json = JSON.parse(text)

    throw new Error(json.message || 'File not found')
  }

  const disposition: string = response.headers['content-disposition'] ?? ''
  const match = disposition.match(/filename\*?=(?:UTF-8''|")?([^";\n]+)/i)
  let filename = match
    ? decodeURIComponent(match[1].trim().replace(/^"|"$/g, ''))
    : fallbackFileName || `document-${id}`

  // Append extension from MIME type if the filename has none
  if (!filename.includes('.') && MIME_TO_EXT[contentType]) {
    filename += MIME_TO_EXT[contentType]
  }

  return { blob: response.data, filename }
}

export const pickerSearch = async (payload: LibraryPickerSearchPayload): Promise<LibraryPickerResult> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.documentLibrary.picker.search, payload)

  return response.data
}

export const trackDocumentUsage = async (payload: TrackDocumentPayload): Promise<void> => {
  await axiosInstance.post(ENDPOINT_PATHS.documentLibrary.documents.track(payload.libraryDocumentId), {
    libraryDocumentId: payload.libraryDocumentId,
    sourceModule: payload.sourceModule,
    sourceId: payload.sourceId
  })
}
