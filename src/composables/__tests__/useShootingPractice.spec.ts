import { mount } from '@vue/test-utils'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { defineComponent } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { useDeleteShootingPracticeMutation } from '../useShootingPractice'
import { deleteShootingPractice } from '@/services/shootingPractice.service'

vi.mock('@/services/shootingPractice.service', () => ({
  createNewTraining: vi.fn(),
  deleteShootingPractice: vi.fn().mockResolvedValue({ id: 2, deleted: true }),
}))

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
