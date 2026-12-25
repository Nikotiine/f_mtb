import { mount } from '@vue/test-utils'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { defineComponent } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { useAmmunitionMutations, useCreateAmmunitionMutation } from '../useAmmunition'
import { deleteAmmunition, updateAmmunition } from '@/services/ammunition.service'

vi.mock('@/services/ammunition.service', () => ({
  fetchAllAmmunitions: vi.fn(),
  createAmmunition: vi.fn().mockResolvedValue({ id: 1 }),
  updateAmmunition: vi.fn().mockResolvedValue({ id: 1 }),
  deleteAmmunition: vi.fn().mockResolvedValue({ id: 1, deleted: true }),
}))

describe('ammunition mutations', () => {
  it('invalidates dependent caches after updates and deletes', async () => {
    const client = new QueryClient()
    const invalidate = vi.spyOn(client, 'invalidateQueries')
    let mutations!: ReturnType<typeof useAmmunitionMutations>
    let create!: ReturnType<typeof useCreateAmmunitionMutation>
    const wrapper = mount(
      defineComponent({
        setup() {
          mutations = useAmmunitionMutations()
          create = useCreateAmmunitionMutation()
          return () => null
        },
      }),
      { global: { plugins: [[VueQueryPlugin, { queryClient: client }]] } },
    )
    await create.mutateAsync({ name: 'Model' } as never)
    await mutations.update.mutateAsync({ id: 1, ammunition: { weight: 40 } })
    await mutations.remove.mutateAsync(1)
    expect(updateAmmunition).toHaveBeenCalledWith(1, { weight: 40 })
    expect(deleteAmmunition).toHaveBeenCalledWith(1, expect.any(Object))
    for (const key of ['ammunitions', 'stocks', 'setup', 'userSetups']) {
      expect(invalidate).toHaveBeenCalledWith({ queryKey: [key] })
    }
    expect(invalidate).toHaveBeenCalledTimes(9)
    wrapper.unmount()
  })
})
