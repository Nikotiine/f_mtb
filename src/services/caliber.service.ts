import { apiClient } from '@/services/apiClient.servicc.ts'

export async function getCalibers() {
  const { data } = await apiClient.api.caliberControllerFindAll()
  return data
}
