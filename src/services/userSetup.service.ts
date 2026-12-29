import type { UserSetupCreateDto } from '@/api/Api.ts'
import { apiClient } from '@/services/apiClient.servicc.ts'

export async function registerUserSetup(payload: UserSetupCreateDto) {
  const { data } = await apiClient.api.userSetupControllerCreate(payload)
  return data
}
export async function fetchAllUserSetup() {
  const { data } = await apiClient.api.userSetupControllerFindAll()
  return data
}
export async function updateSetupShotCount(payload: { id: number; totalShots: number }) {
  const { data } = await apiClient.api.userSetupControllerUpdateShotCount(payload.id, {
    totalShots: payload.totalShots,
  })
  return data
}
export async function updateSetupZeroingDistance(payload: { id: number; zeroingDistance: number }) {
  const { data } = await apiClient.api.userSetupControllerUpdateZeroingDistance(payload.id, {
    zeroingDistance: payload.zeroingDistance,
  })
  return data
}
export async function fetchUserSetupById(id: number) {
  const { data } = await apiClient.api.userSetupControllerFindById(id)
  console.log(data)
  return data
}
