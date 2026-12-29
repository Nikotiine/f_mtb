import { flushPromises, mount } from '@vue/test-utils'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import appRouter from '@/router'
import UserSetupDetailView from '../UserSetupDetailView.vue'

const mocks = vi.hoisted(() => ({ fetch: vi.fn() }))
vi.mock('@/services/userSetup.service.ts', () => ({
  fetchUserSetupById: mocks.fetch,
  updateSetupZeroingDistance: vi.fn(),
}))

function setup(name: string) {
  return {
    weapon: { name, factory: {}, caliber: { id: 1 } },
    optic: { factory: {} },
    shootingHPractice: [],
    zeroingDistance: 50,
    userSubId: 'owner',
  }
}

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  mocks.fetch.mockReset()
})
afterEach(() => vi.unstubAllGlobals())

describe('setup detail breadcrumb', () => {
  it('updates from the loaded weapon and does not retain the old name during navigation', async () => {
    let resolveSecond!: (data: ReturnType<typeof setup>) => void
    const second = new Promise<ReturnType<typeof setup>>((resolve) => {
      resolveSecond = resolve
    })
    mocks.fetch.mockImplementation((id) => {
      if (id === 1) return Promise.resolve(setup('Model A'))
      if (id === 2) return second
      if (id === 3) return Promise.reject(new Error('network'))
      return Promise.resolve(setup(''))
    })
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', name: 'home', component: { template: '<div />' } },
        { path: '/setups', name: 'setups', component: { template: '<div />' } },
        {
          path: '/setup/:id',
          name: 'setup-detail',
          component: UserSetupDetailView,
          props: true,
          meta: appRouter.options.routes.find((route) => route.name === 'setup-detail')!.meta,
        },
      ],
    })
    await router.push('/setup/1')
    await router.isReady()
    const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr } })
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const wrapper = mount(RouterView, {
      global: {
        plugins: [Quasar, i18n, router, [VueQueryPlugin, { queryClient }]],
        stubs: { ShootingPraticeHisotryTableComponent: true },
      },
    })
    await flushPromises()
    expect(wrapper.get('[aria-current="page"]').text()).toContain('Model A')
    expect(mocks.fetch).toHaveBeenCalledTimes(1)

    await router.push('/setup/2')
    await flushPromises()
    expect(wrapper.get('[aria-current="page"]').text()).toContain(fr.setup.detail)
    expect(wrapper.get('[aria-current="page"]').text()).not.toContain('Model A')

    resolveSecond(setup('Model B'))
    await flushPromises()
    expect(wrapper.get('[aria-current="page"]').text()).toContain('Model B')
    expect(mocks.fetch).toHaveBeenCalledTimes(2)

    await router.push('/setup/3')
    await flushPromises()
    expect(wrapper.get('[aria-current="page"]').text()).toContain(fr.setup.detail)
    expect(wrapper.get('[aria-current="page"]').text()).not.toContain('Model B')

    await router.push('/setup/4')
    await flushPromises()
    expect(wrapper.get('[aria-current="page"]').text()).toContain(fr.setup.detail)
    wrapper.unmount()
    queryClient.clear()
  })
})
