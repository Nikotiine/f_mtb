import { apiClient } from '@/services/apiClient.servicc.ts'
import type {
  AmmunitionStockCreateDto,
  AmmunitionStockDto,
  StockByPracticeFilter,
} from '@/api/Api.ts'

export async function getStocks() {
  const { data } = await apiClient.api.ammunitionStockControllerFindAll()
  return data
}

export async function getStockPractices(id: number) {
  const filters: StockByPracticeFilter = {
    practiceId: id,
    limit: 5,
    offset: 0,
  }
  const { data } = await apiClient.api.ammunitionStockControllerPractices({
    filters,
  })
  return data.data
}

export async function createStock(payload: AmmunitionStockCreateDto): Promise<AmmunitionStockDto> {
  const { data } = await apiClient.api.ammunitionStockControllerCreate(payload)
  return data
}

export async function deleteStock(id: number) {
  const { data } = await apiClient.api.ammunitionStockControllerDelete(id)
  return data
}

export async function updateStock(
  id: number,
  payload: AmmunitionStockDto,
): Promise<AmmunitionStockDto> {
  const { data } = await apiClient.api.ammunitionStockControllerEdit(id, payload)
  return data
}
