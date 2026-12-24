import { describe, expect, it, vi } from 'vitest'
import { deleteShootingPractice } from '../shootingPractice.service'

const mocks = vi.hoisted(() => ({ remove: vi.fn() }))
vi.mock('@/services/apiClient.servicc.ts', () => ({
  apiClient: { api: { shootingPracticeControllerDelete: mocks.remove } },
}))

describe('deleteShootingPractice', () => {
  it('calls the generated DELETE endpoint with the session id', async () => {
    mocks.remove.mockResolvedValue({ data: { id: 2, deleted: true } })

    await expect(deleteShootingPractice(2)).resolves.toEqual({ id: 2, deleted: true })
    expect(mocks.remove).toHaveBeenCalledWith(2)
  })
})
