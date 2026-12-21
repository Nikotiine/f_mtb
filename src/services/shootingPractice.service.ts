import type { ShootingPracticeCreateDto, ShootingPracticeDto } from '@/api/Api.ts'
import { apiClient } from '@/services/apiClient.servicc.ts'

export async function createNewTraining(
  payload: ShootingPracticeCreateDto,
): Promise<ShootingPracticeDto> {
  const { data } = await apiClient.api.shootingPracticeControllerCreate(payload)
  return data
}
export function getWindDirectionOptions() {
  return ['Nord', 'Nord-Est', 'Est', 'Sud-Eest', 'Sud', 'Sud-Ouest', 'Ouest', 'Nord-Ouest']
}
