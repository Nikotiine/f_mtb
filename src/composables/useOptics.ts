import type { UpdateOpticDto } from '@/api/Api.ts'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'

import { createOptic, deleteOptic, fetchAllOptics, updateOptic } from '@/services/optic.service.ts'

export function useOpticsQuery() {
  return useQuery({
    queryKey: ['optics'],
    queryFn: fetchAllOptics,
  })
}

export function useCreateOpticMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createOptic,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['optics'] }),
  })
}

// Les configurations embarquent l'optique : leurs caches deviennent obsolètes.
function useInvalidateOptics() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all(
      ['optics', 'setup', 'userSetups', 'dashboard'].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    )
}

export function useUpdateOpticMutation() {
  const invalidate = useInvalidateOptics()
  return useMutation({
    mutationFn: ({ id, optic }: { id: number; optic: UpdateOpticDto }) => updateOptic(id, optic),
    onSuccess: invalidate,
  })
}

export function useRemoveOpticMutation() {
  const invalidate = useInvalidateOptics()
  return useMutation({ mutationFn: deleteOptic, onSuccess: invalidate })
}
