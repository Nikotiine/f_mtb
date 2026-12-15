import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { createAmmunition } from '@/services/ammunition.service.ts'
import { createNewTraining } from '@/services/shootingPractice.service.ts'

export function useCreateShootingPracticeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createNewTraining,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['setup'] })
    },
  })
}
