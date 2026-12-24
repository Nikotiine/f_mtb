import { useMutation, useQueryClient } from '@tanstack/vue-query'
import {
  createNewTraining,
  deleteShootingPractice,
  updateShootingPractice,
} from '@/services/shootingPractice.service.ts'

export function useCreateShootingPracticeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createNewTraining,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['setup'] })
    },
  })
}

export function useDeleteShootingPracticeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteShootingPractice,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['setup'] }),
  })
}

export function useUpdateShootingPracticeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateShootingPractice,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['setup'] }),
  })
}
