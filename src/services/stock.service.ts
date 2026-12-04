import { apiClient } from '@/services/apiClient.servicc.ts'
import type { AmmunitionStockCreateDto, AmmunitionStockDto } from '@/api/Api.ts'

export async function getStocks() {
  const { data } = await apiClient.api.ammunitionStockControllerFindAll()
  console.log(data)
  return data
}

export async function createStock(payload: AmmunitionStockCreateDto): Promise<AmmunitionStockDto> {
  const { data } = await apiClient.api.ammunitionStockControllerCreate(payload)
  return data
}
