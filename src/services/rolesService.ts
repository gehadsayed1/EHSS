import axiosInstance from '@/libs/axios'

export const getRoles = async () => {
  try {
    const response = await axiosInstance.get('/api/roles')

    return response.data
  } catch (error) {
    console.error('Error fetching roles:', error)
    throw error
  }
}
