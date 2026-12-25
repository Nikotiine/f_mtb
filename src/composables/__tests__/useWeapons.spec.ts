import { mount } from '@vue/test-utils'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { defineComponent } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { useWeaponMutations } from '../useWeapons'
import { createWeapon, deleteWeapon, updateWeapon } from '@/services/weapon.service'

vi.mock('@/services/weapon.service', () => ({
  fetchAllWeapons: vi.fn(),
  createWeapon: vi.fn().mockResolvedValue({ id: 1 }),
  updateWeapon: vi.fn().mockResolvedValue({ id: 1 }),
  deleteWeapon: vi.fn().mockResolvedValue({ id: 1, deleted: true }),
}))

describe('weapon mutations', () => {
  it('invalidates weapons and setup caches after each successful write', async () => {
    const client = new QueryClient()
    const invalidate = vi.spyOn(client, 'invalidateQueries')
    let mutations!: ReturnType<typeof useWeaponMutations>
    const wrapper = mount(
      defineComponent({
        setup() {
          mutations = useWeaponMutations()
          return () => null
        },
      }),
      { global: { plugins: [[VueQueryPlugin, { queryClient: client }]] } },
    )
    await mutations.create.mutateAsync({ name: 'M' } as never)
    await mutations.update.mutateAsync({ id: 1, weapon: { strips: 'none' } })
    await mutations.remove.mutateAsync(1)
    expect(createWeapon).toHaveBeenCalled()
    expect(updateWeapon).toHaveBeenCalledWith(1, { strips: 'none' })
    expect(deleteWeapon).toHaveBeenCalled()
    for (const key of ['weapons', 'userSetups', 'setup']) {
      expect(invalidate).toHaveBeenCalledWith({ queryKey: [key] })
    }
    expect(invalidate).toHaveBeenCalledTimes(9)
    wrapper.unmount()
  })

  it('does not invalidate queries on failure', async () => {
    vi.mocked(deleteWeapon).mockRejectedValueOnce(new Error('network'))
    const client = new QueryClient()
    const invalidate = vi.spyOn(client, 'invalidateQueries')
    let mutations!: ReturnType<typeof useWeaponMutations>
    const wrapper = mount(
      defineComponent({
        setup() {
          mutations = useWeaponMutations()
          return () => null
        },
      }),
      { global: { plugins: [[VueQueryPlugin, { queryClient: client }]] } },
    )
    await expect(mutations.remove.mutateAsync(1)).rejects.toThrow('network')
    expect(invalidate).not.toHaveBeenCalled()
    wrapper.unmount()
  })
})
