import axiosInstance from '@/libs/axios'

export const getDepartments = async () => {
  try {
    const response = await axiosInstance.get('/api/departments')

    return response.data
  } catch (error) {
    console.error('Error fetching departments:', error)
    throw error
  }
}
