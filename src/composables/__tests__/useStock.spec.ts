import { mount } from '@vue/test-utils'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { defineComponent } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { useDeleteStockMutation } from '../useStock'
import { deleteStock } from '@/services/stock.service'

vi.mock('@/services/stock.service', () => ({
  createStock: vi.fn(),
  getStocks: vi.fn(),
  updateStock: vi.fn(),
  deleteStock: vi.fn().mockResolvedValue({ id: 2, deleted: true }),
}))

describe('useDeleteStockMutation', () => {
  it('deletes the row and invalidates stock and ammunition queries', async () => {
    const client = new QueryClient()
    const invalidate = vi.spyOn(client, 'invalidateQueries')
    let mutation!: ReturnType<typeof useDeleteStockMutation>
    const wrapper = mount(
      defineComponent({
        setup() {
          mutation = useDeleteStockMutation()
          return () => null
        },
      }),
      { global: { plugins: [[VueQueryPlugin, { queryClient: client }]] } },
    )

    await mutation.mutateAsync(2)
    expect(deleteStock).toHaveBeenCalledWith(2, expect.any(Object))
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['stocks'] })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['ammunitions'] })
    wrapper.unmount()
  })

  it('does not invalidate queries when deletion fails', async () => {
    vi.mocked(deleteStock).mockRejectedValueOnce(new Error('network'))
    const client = new QueryClient()
    const invalidate = vi.spyOn(client, 'invalidateQueries')
    let mutation!: ReturnType<typeof useDeleteStockMutation>
    const wrapper = mount(
      defineComponent({
        setup() {
          mutation = useDeleteStockMutation()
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
