import type { FactoryDto } from '@/api/Api.ts'
import { apiClient } from '@/services/apiClient.servicc.ts'

export async function getFactory(): Promise<FactoryDto[]> {
  const { data } = await apiClient.api.factoryControllerFindAll()
  return data
}
