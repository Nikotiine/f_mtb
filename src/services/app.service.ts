import { apiClient } from '@/services/apiClient.servicc.ts'

export async function fetchBackendVersion(): Promise<string> {
  const res = await apiClient.api.appControllerGetVersion()
  return res.data
}
