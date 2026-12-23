import { useQuery } from '@tanstack/vue-query'
import { fetchBackendVersion } from '@/services/app.service.ts'

export function useAppBackVersionQuery() {
  return useQuery({
    queryFn: fetchBackendVersion,
    queryKey: ['app-version'],
  })
}
