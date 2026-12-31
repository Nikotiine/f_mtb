import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import type { WeaponUpdateDto } from '@/api/Api.ts'
import {
  createWeapon,
  deleteWeapon,
  fetchAllWeapons,
  updateWeapon,
} from '@/services/weapon.service.ts'

export function useWeaponsQuery() {
  return useQuery({
    queryKey: ['weapons'],
    queryFn: fetchAllWeapons,
  })
}

export function useWeaponMutations() {
  const queryClient = useQueryClient()
  const invalidate = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['weapons'] }),
      queryClient.invalidateQueries({ queryKey: ['userSetups'] }),
      queryClient.invalidateQueries({ queryKey: ['setup'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ])

  return {
    create: useMutation({ mutationFn: createWeapon, onSuccess: invalidate }),
    update: useMutation({
      mutationFn: ({ id, weapon }: { id: number; weapon: WeaponUpdateDto }) =>
        updateWeapon(id, weapon),
      onSuccess: invalidate,
    }),
    remove: useMutation({ mutationFn: deleteWeapon, onSuccess: invalidate }),
  }
}
