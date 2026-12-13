import { useQuery } from '@tanstack/vue-query'

import { fetchAllOptics } from '@/services/optic.service.ts'

export function useOpticsQuery() {
  return useQuery({
    queryKey: ['optics'],
    queryFn: fetchAllOptics,
  })
}
