import type {
  AmmunitionDto,
  AmmunitionFilter,
  CreateAmmunitionDto,
  PaginatedResponseDto,
} from '@/api/Api.ts'
import { apiClient } from '@/services/apiClient.servicc.ts'

export async function createAmmunition(payload: CreateAmmunitionDto): Promise<AmmunitionDto> {
  const { data } = await apiClient.api.ammunitionControllerCreate(payload)
  return data
}

export async function fetchAllAmmunitions(filters?: AmmunitionFilter): Promise<AmmunitionDto[]> {
  const toto: AmmunitionFilter = {
    caliberId: undefined,
    factoryId: undefined,
    limit: 10,
    offset: 0,
    name: undefined,
  }

  const response = await apiClient.api.ammunitionControllerFindAll({ filters: toto })
  return Array.isArray(response?.data.data) ? response.data.data : []
}
