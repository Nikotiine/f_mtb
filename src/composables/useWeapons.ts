import { useQuery } from '@tanstack/vue-query'
import { fetchAllWeapons } from '@/services/weapon.service.ts'

export function useWeaponsQuery() {
  return useQuery({
    queryKey: ['weapons'],
    queryFn: fetchAllWeapons,
  })
}
