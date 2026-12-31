import type { AmmunitionDto, AmmunitionFilter, UpdateAmmunitionDto } from '@/api/Api.ts'
import type { Ref } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import {
  createAmmunition,
  deleteAmmunition,
  fetchAllAmmunitions,
  updateAmmunition,
} from '@/services/ammunition.service.ts'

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

export function useAmmunitionMutations() {
  const queryClient = useQueryClient()
  const invalidate = () =>
    Promise.all(
      ['ammunitions', 'stocks', 'setup', 'userSetups', 'dashboard'].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    )
  return {
    update: useMutation({
      mutationFn: ({ id, ammunition }: { id: number; ammunition: UpdateAmmunitionDto }) =>
        updateAmmunition(id, ammunition),
      onSuccess: invalidate,
    }),
    remove: useMutation({ mutationFn: deleteAmmunition, onSuccess: invalidate }),
  }
}
