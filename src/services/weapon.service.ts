import { apiClient } from '@/services/apiClient.servicc.ts'
import type { WeaponCreateDto, WeaponUpdateDto } from '@/api/Api.ts'

export async function fetchAllWeapons() {
  const { data } = await apiClient.api.weaponControllerFindAll()
  return data
}

export async function createWeapon(weapon: WeaponCreateDto) {
  const { data } = await apiClient.api.weaponControllerCreate(weapon)
  return data
}

export async function updateWeapon(id: number, weapon: WeaponUpdateDto) {
  const { data } = await apiClient.api.weaponControllerUpdate(id, weapon)
  return data
}

export async function deleteWeapon(id: number) {
  const { data } = await apiClient.api.weaponControllerDelete(id)
  return data
}
