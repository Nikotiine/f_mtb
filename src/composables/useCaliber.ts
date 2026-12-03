import { getCalibers } from '@/services/caliber.service.ts'
import { useQuery } from '@tanstack/vue-query'

export function useCalibersQuery() {
  return useQuery({
    queryKey: ['calibers'],
    queryFn: getCalibers,
  })
}
