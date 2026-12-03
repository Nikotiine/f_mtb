import type { AmmunitionDto, AmmunitionFilter } from '@/api/Api.ts'
import type { Ref } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { createAmmunition, fetchAllAmmunitions } from '@/services/ammunition.service.ts'
import { createStock } from '@/services/stock.service.ts'

export function useAmmunitionsQuery(filters?: Ref<AmmunitionFilter | undefined>) {
  return useQuery<AmmunitionDto[], Error>({
    queryKey: ['ammunitions', filters],
    queryFn: () => fetchAllAmmunitions(filters?.value),
  })
}
export function useCreateAmmunitionMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createAmmunition,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ammunitions'] })
    },
  })
}
