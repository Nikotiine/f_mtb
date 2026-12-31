import { flushPromises, mount } from '@vue/test-utils'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { defineComponent, ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { DashboardControllerGetDashboardParamsPeriodEnum as Period } from '@/api/Api'
import { useDashboard } from '../useDashboard'

const mocks = vi.hoisted(() => ({
  fetch: vi.fn<() => Promise<{ data: { ammunition: never[] } }>>(),
}))
vi.mock('@/services/apiClient.servicc', () => ({
  apiClient: { api: { dashboardControllerGetDashboard: mocks.fetch } },
}))

describe('useDashboard', () => {
  it('attend un utilisateur et isole les caches par identifiant', async () => {
    mocks.fetch.mockReset().mockResolvedValue({ data: { ammunition: [] } })
    const user = ref('')
    const period = ref<Period>(Period.Value6)
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const wrapper = mount(
      defineComponent({
        setup() {
          useDashboard(user, period)
          return () => null
        },
      }),
      { global: { plugins: [[VueQueryPlugin, { queryClient: client }]] } },
    )
    await flushPromises()
    expect(mocks.fetch).not.toHaveBeenCalled()
    user.value = 'alice'
    await flushPromises()
    expect(mocks.fetch).toHaveBeenCalledTimes(1)
    expect(
      client.getQueryCache().find({ queryKey: ['dashboard', 'alice'], exact: false }),
    ).toBeDefined()
    user.value = 'bob'
    await flushPromises()
    expect(mocks.fetch).toHaveBeenCalledTimes(2)
    expect(
      client.getQueryCache().find({ queryKey: ['dashboard', 'bob'], exact: false }),
    ).toBeDefined()
    wrapper.unmount()
  })
})
