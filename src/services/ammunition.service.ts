import type {
  AmmunitionDto,
  AmmunitionFilter,
  CreateAmmunitionDto,
  PaginatedResponseDto,
  UpdateAmmunitionDto,
} from '@/api/Api.ts'
import { apiClient } from '@/services/apiClient.servicc.ts'

export async function createAmmunition(payload: CreateAmmunitionDto): Promise<AmmunitionDto> {
  const { data } = await apiClient.api.ammunitionControllerCreate(payload)
  return data
}

export async function updateAmmunition(id: number, payload: UpdateAmmunitionDto) {
  const { data } = await apiClient.api.ammunitionControllerUpdate(id, payload)
  return data
}

export async function deleteAmmunition(id: number) {
  const { data } = await apiClient.api.ammunitionControllerDelete(id)
  return data
}

export async function fetchAllAmmunitions(filters?: AmmunitionFilter): Promise<AmmunitionDto[]> {
  const noFilter: AmmunitionFilter = {
    caliberId: undefined,
    factoryId: undefined,
    limit: 0,
    offset: 0,
    name: undefined,
    userSubId: undefined,
  }
  const cleanFilters = filters
    ? Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== undefined && v !== null && v !== ''),
      )
    : undefined

  const response = await apiClient.api.ammunitionControllerFindAll({
    filters: filters ? cleanFilters : noFilter,
  })
  return Array.isArray(response?.data.data) ? response.data.data : []
}
