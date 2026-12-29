import type { CreateOpticDto, UpdateOpticDto } from '@/api/Api.ts'
import { apiClient } from '@/services/apiClient.servicc.ts'

export async function fetchAllOptics() {
  const { data } = await apiClient.api.opticControllerFindAll()
  return data
}

export async function createOptic(payload: CreateOpticDto) {
  const { data } = await apiClient.api.opticControllerCreate(payload)
  return data
}

export async function updateOptic(id: number, payload: UpdateOpticDto) {
  const { data } = await apiClient.api.opticControllerUpdate(id, payload)
  return data
}

export async function deleteOptic(id: number) {
  const { data } = await apiClient.api.opticControllerDelete(id)
  return data
}
