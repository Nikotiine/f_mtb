import { apiClient } from '@/services/apiClient.servicc.ts'

export async function fetchAllOptics() {
  const { data } = await apiClient.api.opticControllerFindAll()
  return data
}
