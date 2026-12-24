import { describe, expect, it, vi } from 'vitest'
import { deleteStock } from '../stock.service'

const mocks = vi.hoisted(() => ({ remove: vi.fn() }))
vi.mock('@/services/apiClient.servicc.ts', () => ({
  apiClient: { api: { ammunitionStockControllerDelete: mocks.remove } },
}))

describe('deleteStock', () => {
  it('calls the generated DELETE endpoint with the stock id', async () => {
    mocks.remove.mockResolvedValue({ data: { id: 2, deleted: true } })

    await expect(deleteStock(2)).resolves.toEqual({ id: 2, deleted: true })
    expect(mocks.remove).toHaveBeenCalledWith(2)
  })
})
