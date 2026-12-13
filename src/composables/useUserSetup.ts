import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import {
  fetchAllUserSetup,
  fetchUserSetupById,
  registerUserSetup,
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
