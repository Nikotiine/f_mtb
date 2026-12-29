import { afterEach, describe, expect, it, vi } from 'vitest'
import axiosInstance from '../../../axios.interceptor'

describe('404 handling', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it.each([
    ['delete', '/api/shooting-practice/42', 'original'],
    ['delete', '/api/ammunition-stock/42', 'original'],
    ['put', '/api/shooting-practice/42', 'original'],
    ['put', '/api/ammunition-stock/42', '/error/404'],
    ['patch', '/api/user-setup/42/shot-count', 'original'],
    ['patch', '/api/user-setup/42/zeroing-distance', 'original'],
    ['patch', '/api/user-setup/42/other', '/error/404'],
    ['patch', '/api/weapon/42', 'original'],
    ['delete', '/api/weapon/42', 'original'],
    ['patch', '/api/ammunition/42', 'original'],
    ['delete', '/api/ammunition/42', 'original'],
    ['get', '/api/ammunition/42', '/error/404'],
    ['get', '/api/weapon/42', '/error/404'],
    ['get', '/api/ammunition-stock/42', '/error/404'],
    ['get', '/api/shooting-practice/42', '/error/404'],
    ['delete', '/api/other/42', '/error/404'],
  ])('handles %s %s without changing unrelated redirects', async (method, url, expected) => {
    const location = { href: 'original' }
    vi.stubGlobal('window', { location })
    const failure = { config: { method, url }, response: { status: 404 } }
    const adapter = vi.fn().mockRejectedValue(failure)

    await expect(axiosInstance.request({ method, url, adapter })).rejects.toBe(failure)
    expect(location.href).toBe(expected)
  })
})
