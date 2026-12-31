import { flushPromises, mount } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import en from '@/i18n/locale/en.json'
import DashboardView from '../DashboardView.vue'

const state = vi.hoisted(() => ({ refetch: vi.fn<() => void>() }))
const data = ref({
  ammunition: [{ id: 1, name: '.22/Fab-A', count: 2 }],
  setups: [{ id: 5, name: 'Setup A', count: 2 }],
  ranges: [{ id: 0, name: 'Stand A', count: 1 }],
  standardDeviations: [
    {
      id: 7,
      setupId: 5,
      name: '.22/Fab-A',
      range: 'Stand A',
      shootingAt: '2026-10-10T12:00:00Z',
      value: 2.5,
    },
  ],
  spreads: [],
  stock: [
    {
      id: 3,
      name: '.22',
      quantity: 105,
      details: [
        {
          name: 'Fab/A',
          quantity: 105,
          packagings: [
            { boxQuantity: 2, boxPackaging: 50, quantityOutOfBox: 5 },
            { boxQuantity: 0, boxPackaging: 20, quantityOutOfBox: 0 },
          ],
        },
      ],
    },
  ],
  months: [
    {
      month: '2026-10',
      sessions: 1,
      calibers: [
        { id: 3, name: '.22', quantity: 20 },
        { id: 0, name: '', quantity: 7 },
      ],
    },
    {
      month: '2026-11',
      sessions: 0,
      calibers: [
        { id: 0, name: '', quantity: 0 },
        { id: 3, name: '.22', quantity: 4 },
      ],
    },
  ],
})
const isError = ref(false)
const isPending = ref(false)
let periodRef: { value: string }
vi.mock('@josempgon/vue-keycloak', () => ({
  useKeycloak: () => ({ username: ref('Niko'), userId: ref('alice') }),
}))
vi.mock('@/composables/useDashboard', () => ({
  useDashboard: (_user: unknown, period: { value: string }) => {
    periodRef = period
    return { data, isError, isPending, refetch: state.refetch }
  },
}))
const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr, en } })
function render() {
  return mount(DashboardView, {
    global: {
      plugins: [Quasar, i18n],
      stubs: {
        DashboardChart: true,
        DashboardStockChart: true,
        RouterLink: { name: 'RouterLink', props: ['to'], template: '<a><slot /></a>' },
      },
    },
  })
}
afterEach(() => {
  isError.value = false
  isPending.value = false
  i18n.global.locale.value = 'fr'
})

describe('DashboardView', () => {
  it('affiche les classements et les liens vers la seance et le stock', async () => {
    const wrapper = render()
    expect(wrapper.text()).toContain('Bienvenue, Niko')
    expect(wrapper.text()).toContain('Cartouches tirées : 2')
    expect(wrapper.text()).toContain('Séances : 2')
    expect(wrapper.findComponent({ name: 'DashboardStockChart' }).props('stock')).toEqual(
      data.value.stock,
    )
    const headings = wrapper.findAll('h2')
    const deviation = headings.find((heading) => heading.text() === 'Meilleurs écarts types')
    const spread = headings.find((heading) => heading.text() === 'Meilleurs spreads')
    expect(deviation?.element.closest('.row')).toBe(spread?.element.closest('.row'))
    const stockLink = wrapper.findAll('a').find((link) => link.text() === '.22')
    expect(stockLink?.element.parentElement?.querySelector('span')?.textContent?.trim()).toBe('105')
    expect(wrapper.get('button[aria-label="Détail du stock : .22"]').text()).toContain(
      'Détail du stock',
    )
    expect(wrapper.text()).toContain('Aucune mesure disponible')
    const targets = wrapper
      .findAllComponents({ name: 'RouterLink' })
      .map((link) => link.props('to'))
    expect(targets).toContainEqual({
      name: 'setup-detail',
      params: { id: 5 },
      query: { practice: 7 },
    })
    expect(targets).toContainEqual({ name: 'stocks', query: { caliber: '.22' } })
    expect(periodRef.value).toBe('6')
    wrapper.findComponent({ name: 'QSelect' }).vm.$emit('update:modelValue', '3')
    await flushPromises()
    expect(periodRef.value).toBe('3')
    wrapper.unmount()
  })

  it('ouvre le detail du calibre dans une modale avec les boites et le hors boite', async () => {
    const wrapper = render()
    await wrapper.get('button[aria-label="Détail du stock : .22"]').trigger('click')
    await flushPromises()
    const dialog = document.body.querySelector('[role="dialog"]')
    expect(dialog?.getAttribute('aria-label')).toBe('Détail des munitions : .22')
    expect(dialog?.textContent).toContain('Fab/A : 105')
    expect(dialog?.textContent).toContain('Boîtes : 2 (50 cartouches par boîte)')
    expect(dialog?.textContent).toContain('Hors boîte : 5')
    expect(dialog?.textContent).toContain('Boîtes : 0 (20 cartouches par boîte)')
    expect(dialog?.textContent).toContain('Hors boîte : 0')
    const close = dialog?.querySelector<HTMLButtonElement>('button[aria-label="Fermer"]')
    expect(close).toBeTruthy()
    close?.click()
    await flushPromises()
    expect(wrapper.findComponent({ name: 'QDialog' }).props('modelValue')).toBe(false)
    wrapper.unmount()
  })

  it('permet de changer de graphique et de lire ses donnees', async () => {
    const wrapper = render()
    await wrapper.get('button[aria-label="Graphique suivant"]').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('2 / 2')
    expect(wrapper.text()).toContain('Cartouches tirées par calibre et par mois')
    const table = wrapper.getComponent({ name: 'QTable' })
    expect(table.findAll('thead th').map((header) => header.text())).toEqual([
      'Mois',
      '.22',
      'Calibre inconnu',
    ])
    const rows = table.findAll('tbody tr')
    expect(rows[0]?.text()).toContain('octobre 2026')
    expect(rows[0]?.findAll('td').map((cell) => cell.text())).toEqual(['20', '7'])
    expect(rows[1]?.text()).toContain('novembre 2026')
    expect(rows[1]?.findAll('td').map((cell) => cell.text())).toEqual(['4', '0'])
    i18n.global.locale.value = 'en'
    await flushPromises()
    expect(table.text()).toContain('October 2026')
    expect(table.text()).toContain('Unknown caliber')
    wrapper.unmount()
  })

  it('affiche les seances et le total des tirs mensuels avec les mois localises', async () => {
    const wrapper = render()
    const table = wrapper.getComponent({ name: 'QTable' })
    expect(table.findAll('thead th').map((header) => header.text())).toEqual([
      'Mois',
      'Séances dans le mois',
      'Cartouches tirées',
    ])
    const rows = table.findAll('tbody tr')
    expect(rows[0]?.text()).toContain('octobre 2026')
    expect(rows[0]?.findAll('td').map((cell) => cell.text())).toEqual(['1', '27'])
    expect(rows[1]?.text()).toContain('novembre 2026')
    expect(rows[1]?.findAll('td').map((cell) => cell.text())).toEqual(['0', '4'])
    i18n.global.locale.value = 'en'
    await flushPromises()
    expect(table.text()).toContain('October 2026')
    expect(table.text()).toContain('Sessions in the month')
    wrapper.unmount()
  })

  it('affiche tous les mois sans pagination dans le tableau des seances', () => {
    const originalMonths = data.value.months
    data.value.months = Array.from({ length: 12 }, (_, index) => ({
      month: `2026-${String(index + 1).padStart(2, '0')}`,
      sessions: 0,
      calibers: [],
    }))
    const wrapper = render()
    expect(wrapper.getComponent({ name: 'QTable' }).findAll('tbody tr')).toHaveLength(12)
    wrapper.unmount()
    data.value.months = originalMonths
  })

  it('affiche tous les mois sans pagination dans le tableau des calibres', async () => {
    const originalMonths = data.value.months
    data.value.months = Array.from({ length: 12 }, (_, index) => ({
      month: `2026-${String(index + 1).padStart(2, '0')}`,
      sessions: 0,
      calibers: [{ id: 3, name: '.22', quantity: index }],
    }))
    const wrapper = render()
    await wrapper.get('button[aria-label="Graphique suivant"]').trigger('click')
    const table = wrapper.getComponent({ name: 'QTable' })
    expect(table.findAll('tbody tr')).toHaveLength(12)
    expect(table.findAll('tbody tr')[11]?.text()).toContain('11')
    wrapper.unmount()
    data.value.months = originalMonths
  })

  it('colore chaque total de stock selon les seuils du widget stock', () => {
    const originalStock = data.value.stock
    data.value.stock = [200, 201, 500, 501, 1000, 1001].map((quantity, id) => ({
      id,
      name: `Calibre ${id}`,
      quantity,
      details: [],
    }))
    const wrapper = render()
    const totals = wrapper.findAll('li > span').filter((span) => /^\d+$/.test(span.text()))
    expect(totals.map((span) => span.attributes('class'))).toEqual([
      'text-red-9',
      'text-deep-orange-10',
      'text-deep-orange-10',
      'text-green-9',
      'text-green-9',
      'text-primary',
    ])
    wrapper.unmount()
    data.value.stock = originalStock
  })

  it('propose une relance en cas d’erreur', async () => {
    isError.value = true
    const wrapper = render()
    expect(wrapper.get('[role="alert"]').text()).toContain('Impossible de charger')
    await wrapper.get('[role="alert"] button').trigger('click')
    expect(state.refetch).toHaveBeenCalled()
    wrapper.unmount()
  })
})
