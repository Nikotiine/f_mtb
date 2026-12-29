import { mount } from '@vue/test-utils'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { defineComponent } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import {
  useUpdateSetupShotCountMutation,
  useUpdateSetupZeroingDistanceMutation,
} from '../useUserSetup'
import { updateSetupShotCount, updateSetupZeroingDistance } from '@/services/userSetup.service'

vi.mock('@/services/userSetup.service', () => ({
  fetchAllUserSetup: vi.fn(),
  fetchUserSetupById: vi.fn(),
  registerUserSetup: vi.fn(),
  updateSetupShotCount: vi.fn().mockResolvedValue({ totalShots: 101 }),
  updateSetupZeroingDistance: vi.fn().mockResolvedValue({ zeroingDistance: 100 }),
}))

describe('useUpdateSetupShotCountMutation', () => {
  it('invalidates both setup caches only after a successful update', async () => {
    const client = new QueryClient()
    const invalidate = vi.spyOn(client, 'invalidateQueries')
    let mutation!: ReturnType<typeof useUpdateSetupShotCountMutation>
    const wrapper = mount(
      defineComponent({
        setup() {
          mutation = useUpdateSetupShotCountMutation()
          return () => null
        },
      }),
      { global: { plugins: [[VueQueryPlugin, { queryClient: client }]] } },
    )

    await mutation.mutateAsync({ id: 1, totalShots: 101 })
    expect(updateSetupShotCount).toHaveBeenCalledWith(
      { id: 1, totalShots: 101 },
      expect.any(Object),
    )
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['setup'] })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['userSetups'] })
    invalidate.mockClear()
    vi.mocked(updateSetupShotCount).mockRejectedValueOnce(new Error('network'))
    await expect(mutation.mutateAsync({ id: 1, totalShots: 102 })).rejects.toThrow('network')
    expect(invalidate).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  describe('useUpdateSetupZeroingDistanceMutation', () => {
    it('invalidates both setup caches on success only', async () => {
      const client = new QueryClient()
      const invalidate = vi.spyOn(client, 'invalidateQueries')
      let mutation!: ReturnType<typeof useUpdateSetupZeroingDistanceMutation>
      const wrapper = mount(
        defineComponent({
          setup() {
            mutation = useUpdateSetupZeroingDistanceMutation()
            return () => null
          },
        }),
        { global: { plugins: [[VueQueryPlugin, { queryClient: client }]] } },
      )
      await mutation.mutateAsync({ id: 1, zeroingDistance: 100 })
      expect(invalidate).toHaveBeenCalledWith({ queryKey: ['setup'] })
      expect(invalidate).toHaveBeenCalledWith({ queryKey: ['userSetups'] })
      invalidate.mockClear()
      vi.mocked(updateSetupZeroingDistance).mockRejectedValueOnce(new Error('network'))
      await expect(mutation.mutateAsync({ id: 1, zeroingDistance: 200 })).rejects.toThrow('network')
      expect(invalidate).not.toHaveBeenCalled()
      wrapper.unmount()
    })
  })
})
