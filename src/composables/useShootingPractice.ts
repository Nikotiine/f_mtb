import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { type Ref } from 'vue'
import {
  createNewTraining,
  deleteShootingPractice,
  fetchShootingShots,
  importShootingShots,
  updateShootingPractice,
} from '@/services/shootingPractice.service.ts'

export function useShootingShotsQuery(id: Ref<number>) {
  return useQuery({
    queryKey: ['shootingShots', id],
    queryFn: () => fetchShootingShots(id.value),
  })
}

export function useImportShootingShotsMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: importShootingShots,
    onSuccess: (_data, variables) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['shootingShots', variables.id] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['setup'] }),
        queryClient.invalidateQueries({ queryKey: ['userSetups'] }),
      ]),
  })
}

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
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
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
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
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
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ]),
  })
}
