import type {
  ShootingPracticeCreateDto,
  ShootingPracticeDto,
  ShootingPracticeTableDto,
  ShootingShotsImportDto,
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

export async function importShootingShots({
  id,
  ...payload
}: ShootingShotsImportDto & { id: number }) {
  const { data } = await apiClient.api.shootingPracticeControllerReplaceShots(id, payload)
  return data
}

export async function fetchShootingShots(id: number) {
  const { data } = await apiClient.api.shootingPracticeControllerFindShots(id)
  return data
}

export function getWindDirectionOptions() {
  return ['Nord', 'Nord-Est', 'Est', 'Sud-Eest', 'Sud', 'Sud-Ouest', 'Ouest', 'Nord-Ouest']
}
