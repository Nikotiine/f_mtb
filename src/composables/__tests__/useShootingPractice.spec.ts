import { mount } from '@vue/test-utils'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { defineComponent } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import {
  useCreateShootingPracticeMutation,
  useDeleteShootingPracticeMutation,
  useUpdateShootingPracticeMutation,
} from '../useShootingPractice'
import {
  createNewTraining,
  deleteShootingPractice,
  updateShootingPractice,
} from '@/services/shootingPractice.service'

vi.mock('@/services/shootingPractice.service', () => ({
  createNewTraining: vi.fn().mockResolvedValue({ id: 2 }),
  deleteShootingPractice: vi.fn().mockResolvedValue({ id: 2, deleted: true }),
  updateShootingPractice: vi.fn().mockResolvedValue({ id: 2 }),
}))

describe('useCreateShootingPracticeMutation', () => {
  it('invalidates both setup caches after creating a session', async () => {
    const client = new QueryClient()
    const invalidate = vi.spyOn(client, 'invalidateQueries')
    let mutation!: ReturnType<typeof useCreateShootingPracticeMutation>
    const wrapper = mount(
      defineComponent({
        setup() {
          mutation = useCreateShootingPracticeMutation()
          return () => null
        },
      }),
      { global: { plugins: [[VueQueryPlugin, { queryClient: client }]] } },
    )
    const practice = { userSetupId: 1, numberOfShots: 20 } as never
    await mutation.mutateAsync(practice)
    expect(createNewTraining).toHaveBeenCalledWith(practice, expect.any(Object))
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['setup'] })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['userSetups'] })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['stocks'] })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['stockPractices'] })
    wrapper.unmount()
  })
})

describe('useDeleteShootingPracticeMutation', () => {
  it('deletes the requested session and invalidates setup queries', async () => {
    const client = new QueryClient()
    const invalidate = vi.spyOn(client, 'invalidateQueries')
    let mutation!: ReturnType<typeof useDeleteShootingPracticeMutation>
    const component = defineComponent({
      setup() {
        mutation = useDeleteShootingPracticeMutation()
        return () => null
      },
    })

    const wrapper = mount(component, {
      global: { plugins: [[VueQueryPlugin, { queryClient: client }]] },
    })

    await mutation.mutateAsync(2)

    expect(deleteShootingPractice).toHaveBeenCalledWith(2, expect.any(Object))
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['setup'] })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['userSetups'] })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['stocks'] })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['stockPractices'] })
    wrapper.unmount()
  })

  it('does not invalidate setup queries if deletion fails', async () => {
    vi.mocked(deleteShootingPractice).mockRejectedValueOnce(new Error('network'))
    const client = new QueryClient()
    const invalidate = vi.spyOn(client, 'invalidateQueries')
    let mutation!: ReturnType<typeof useDeleteShootingPracticeMutation>
    const wrapper = mount(
      defineComponent({
        setup() {
          mutation = useDeleteShootingPracticeMutation()
          return () => null
        },
      }),
      { global: { plugins: [[VueQueryPlugin, { queryClient: client }]] } },
    )

    await expect(mutation.mutateAsync(2)).rejects.toThrow('network')
    expect(invalidate).not.toHaveBeenCalled()
    wrapper.unmount()
  })
})

describe('useUpdateShootingPracticeMutation', () => {
  it.each([true, false])(
    'invalidates setup queries only after a successful update: %s',
    async (success) => {
      const client = new QueryClient()
      const invalidate = vi.spyOn(client, 'invalidateQueries')
      let mutation!: ReturnType<typeof useUpdateShootingPracticeMutation>
      const wrapper = mount(
        defineComponent({
          setup() {
            mutation = useUpdateShootingPracticeMutation()
            return () => null
          },
        }),
        { global: { plugins: [[VueQueryPlugin, { queryClient: client }]] } },
      )
      if (!success) vi.mocked(updateShootingPractice).mockRejectedValueOnce(new Error('network'))
      const practice = { id: 2 } as never
      if (success) {
        await mutation.mutateAsync(practice)
        expect(invalidate).toHaveBeenCalledWith({ queryKey: ['setup'] })
        expect(invalidate).toHaveBeenCalledWith({ queryKey: ['userSetups'] })
        expect(invalidate).toHaveBeenCalledWith({ queryKey: ['stocks'] })
        expect(invalidate).toHaveBeenCalledWith({ queryKey: ['stockPractices'] })
      } else {
        await expect(mutation.mutateAsync(practice)).rejects.toThrow('network')
        expect(invalidate).not.toHaveBeenCalled()
      }
      expect(updateShootingPractice).toHaveBeenCalledWith(practice, expect.any(Object))
      wrapper.unmount()
    },
  )
})
