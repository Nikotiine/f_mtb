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
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['setup'] }),
        queryClient.invalidateQueries({ queryKey: ['userSetups'] }),
        queryClient.invalidateQueries({ queryKey: ['stocks'] }),
        queryClient.invalidateQueries({ queryKey: ['stockPractices'] }),
      ]),
  })
}

export function useDeleteShootingPracticeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteShootingPractice,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['setup'] }),
        queryClient.invalidateQueries({ queryKey: ['userSetups'] }),
        queryClient.invalidateQueries({ queryKey: ['stocks'] }),
        queryClient.invalidateQueries({ queryKey: ['stockPractices'] }),
      ]),
  })
}

export function useUpdateShootingPracticeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateShootingPractice,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['setup'] }),
        queryClient.invalidateQueries({ queryKey: ['userSetups'] }),
        queryClient.invalidateQueries({ queryKey: ['stocks'] }),
        queryClient.invalidateQueries({ queryKey: ['stockPractices'] }),
      ]),
  })
}
