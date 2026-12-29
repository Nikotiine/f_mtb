import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import {
  fetchAllUserSetup,
  fetchUserSetupById,
  registerUserSetup,
  updateSetupShotCount,
  updateSetupZeroingDistance,
} from '@/services/userSetup.service.ts'
import { computed, type Ref } from 'vue'

export function useUserSetupMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: registerUserSetup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSetups'] })
    },
  })
}
export function useUserSetupQuery() {
  return useQuery({
    queryFn: fetchAllUserSetup,
    queryKey: ['userSetups'],
  })
}
export function useUserSetupQueryById(id: Ref<number>) {
  return useQuery({
    queryKey: ['setup', id],
    queryFn: () => fetchUserSetupById(id.value),
    enabled: computed(() => id.value > 0),
  })
}

export function useUpdateSetupShotCountMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateSetupShotCount,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['userSetups'] }),
        queryClient.invalidateQueries({ queryKey: ['setup'] }),
      ]),
  })
}

export function useUpdateSetupZeroingDistanceMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateSetupZeroingDistance,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['userSetups'] }),
        queryClient.invalidateQueries({ queryKey: ['setup'] }),
      ]),
  })
}
