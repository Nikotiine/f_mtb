import type {
  ShootingPracticeCreateDto,
  ShootingPracticeDto,
  ShootingPracticeTableDto,
} from '@/api/Api.ts'
import { apiClient } from '@/services/apiClient.servicc.ts'

export async function createNewTraining(
  payload: ShootingPracticeCreateDto,
): Promise<ShootingPracticeDto> {
  const { data } = await apiClient.api.shootingPracticeControllerCreate(payload)
  return data
}

export async function deleteShootingPractice(id: number) {
  const { data } = await apiClient.api.shootingPracticeControllerDelete(id)
  return data
}

export async function updateShootingPractice(practice: ShootingPracticeTableDto) {
  const { data } = await apiClient.api.shootingPracticeControllerEdit(practice.id, practice)
  return data
}

export function getWindDirectionOptions() {
  return ['Nord', 'Nord-Est', 'Est', 'Sud-Eest', 'Sud', 'Sud-Ouest', 'Ouest', 'Nord-Ouest']
}
