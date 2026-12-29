import { mount } from '@vue/test-utils'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { defineComponent } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import {
  useCreateOpticMutation,
  useRemoveOpticMutation,
  useUpdateOpticMutation,
} from '../useOptics'
import { deleteOptic, updateOptic } from '@/services/optic.service'

vi.mock('@/services/optic.service', () => ({
  fetchAllOptics: vi.fn<(...args: unknown[]) => unknown>(),
  createOptic: vi.fn<(...args: unknown[]) => unknown>().mockResolvedValue({ id: 1 }),
  updateOptic: vi.fn<(...args: unknown[]) => unknown>().mockResolvedValue({ id: 1 }),
  deleteOptic: vi.fn<(...args: unknown[]) => unknown>().mockResolvedValue({ id: 1, deleted: true }),
}))

describe('optic mutations', () => {
  it('invalidates optics and dependent setup caches', async () => {
    const client = new QueryClient()
    const invalidate = vi.spyOn(client, 'invalidateQueries')
    let create!: ReturnType<typeof useCreateOpticMutation>
    let update!: ReturnType<typeof useUpdateOpticMutation>
    let remove!: ReturnType<typeof useRemoveOpticMutation>
    const wrapper = mount(
      defineComponent({
        setup() {
          create = useCreateOpticMutation()
          update = useUpdateOpticMutation()
          remove = useRemoveOpticMutation()
          return () => null
        },
      }),
      { global: { plugins: [[VueQueryPlugin, { queryClient: client }]] } },
    )
    await create.mutateAsync({ name: 'Strike', factory: { id: 1 } })
    expect(invalidate).toHaveBeenCalledTimes(1)
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['optics'] })
    await update.mutateAsync({ id: 1, optic: { maxZoom: 12 } })
    await remove.mutateAsync(1)
    expect(updateOptic).toHaveBeenCalledWith(1, { maxZoom: 12 })
    expect(deleteOptic).toHaveBeenCalledWith(1, expect.any(Object))
    for (const key of ['optics', 'setup', 'userSetups']) {
      expect(invalidate).toHaveBeenCalledWith({ queryKey: [key] })
    }
    expect(invalidate).toHaveBeenCalledTimes(7)
    wrapper.unmount()
  })
})
