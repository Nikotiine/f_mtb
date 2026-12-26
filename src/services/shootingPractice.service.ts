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

export async function deleteShootingPractice(payload: number | { id: number; restore?: boolean }) {
  const { data } =
    typeof payload === 'number'
      ? await apiClient.api.shootingPracticeControllerDelete(payload)
      : await apiClient.api.shootingPracticeControllerDelete(payload.id, {
          restore: payload.restore,
        })
  return data
}

export async function updateShootingPractice(practice: ShootingPracticeTableDto) {
  const { data } = await apiClient.api.shootingPracticeControllerEdit(practice.id, practice)
  return data
}

export function getWindDirectionOptions() {
  return ['Nord', 'Nord-Est', 'Est', 'Sud-Eest', 'Sud', 'Sud-Ouest', 'Ouest', 'Nord-Ouest']
}
