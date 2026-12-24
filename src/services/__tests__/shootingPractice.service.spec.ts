import { describe, expect, it, vi } from 'vitest'
import { deleteShootingPractice, updateShootingPractice } from '../shootingPractice.service'

const mocks = vi.hoisted(() => ({ remove: vi.fn(), update: vi.fn() }))
vi.mock('@/services/apiClient.servicc.ts', () => ({
  apiClient: {
    api: {
      shootingPracticeControllerDelete: mocks.remove,
      shootingPracticeControllerEdit: mocks.update,
    },
  },
}))

describe('deleteShootingPractice', () => {
  it('calls the generated DELETE endpoint with the session id', async () => {
    mocks.remove.mockResolvedValue({ data: { id: 2, deleted: true } })

    await expect(deleteShootingPractice(2)).resolves.toEqual({ id: 2, deleted: true })
    expect(mocks.remove).toHaveBeenCalledWith(2)
  })
})

describe('updateShootingPractice', () => {
  it('passes the row id and complete payload to the generated PUT endpoint', async () => {
    const practice = { id: 2, notes: '' } as never
    mocks.update.mockResolvedValue({ data: practice })
    await expect(updateShootingPractice(practice)).resolves.toEqual(practice)
    expect(mocks.update).toHaveBeenCalledWith(2, practice)
  })
})
