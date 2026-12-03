import { useQuery } from '@tanstack/vue-query'
import { getFactory } from '@/services/factory.service.ts'

export function useFactory() {
  return useQuery({
    queryKey: ['factories'],
    queryFn: getFactory,
  })
}
