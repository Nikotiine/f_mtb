import type { ShootingPracticeCreateDto, ShootingPracticeDto } from '@/api/Api.ts'
import { apiClient } from '@/services/apiClient.servicc.ts'

export async function createNewTraining(
  payload: ShootingPracticeCreateDto,
): Promise<ShootingPracticeDto> {
  const { data } = await apiClient.api.shootingPracticeControllerCreate(payload)
  return data
}
