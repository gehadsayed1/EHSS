import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'

import type {
  DocumentCategory,
  CreateCategoryPayload,
  UpdateCategoryPayload,
  LibraryStatistics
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
