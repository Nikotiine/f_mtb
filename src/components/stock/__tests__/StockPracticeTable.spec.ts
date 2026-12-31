import { flushPromises, mount } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import StockPracticeTable from '../StockPracticeTable.vue'

vi.mock('@/composables/useStock.ts', () => ({
  useStockPractices: () => ({
    data: ref([
      { id: 3, shootingAt: '2026-01-01T10:00:00Z', range: 'Stand', userSetupId: 4 },
      { id: 5, shootingAt: '2026-01-02T10:00:00Z', range: 'Autre', userSetupId: null },
    ]),
    isLoading: ref(false),
    isError: ref(false),
  }),
}))

describe('StockPracticeTable', () => {
  it('links each session with a setup to its opened details', async () => {
    const page = { template: '<div />' }
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: page },
        { path: '/setup/:id', name: 'setup-detail', component: page },
      ],
    })
    await router.push('/')
    const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr } })
    const wrapper = mount(StockPracticeTable, {
      props: { stockId: 7 },
      global: { plugins: [Quasar, i18n, router] },
    })
    await flushPromises()

    const links = wrapper.findAll('tbody a')
    expect(links).toHaveLength(1)
    expect(links[0]!.attributes('href')).toBe('/setup/4?practice=3&stock=7')
    expect(links[0]!.attributes('aria-label')).toContain('Voir la séance Stand du')
    wrapper.unmount()
  })
})
