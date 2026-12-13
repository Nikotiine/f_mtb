import { apiClient } from '@/services/apiClient.servicc.ts'

export async function fetchAllWeapons() {
  const { data } = await apiClient.api.weaponControllerFindAll()
  return data
}
