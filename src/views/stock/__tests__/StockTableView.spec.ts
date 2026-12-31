import { mount, flushPromises } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import StockTableView from '../StockTableView.vue'

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  notify: vi.fn(),
  stocks: [] as object[],
}))
const pending = ref(false)
vi.mock('@/composables/useStock.ts', () => ({
  useStocks: () => ({
    data: ref(
      mocks.stocks.length
        ? mocks.stocks
        : [
            {
              id: 1,
              boxQuantity: 2,
              boxPackaging: 50,
              quantityOutOfBox: 5,
              ammunition: {
                id: 1,
                name: 'Ammo',
                initialSpeed: 320,
                factory: { name: 'Factory' },
                caliber: { name: 'C' },
              },
            },
          ],
    ),
    isLoading: ref(false),
    isError: ref(false),
    isSuccess: ref(true),
  }),
  useUpdateStockMutation: () => ({ mutate: vi.fn() }),
  useDeleteStockMutation: () => ({ mutate: mocks.mutate, isPending: pending }),
  useStockPractices: () => ({
    data: ref([
      {
        id: 3,
        shootingAt: '2026-01-01T10:00:00Z',
        numberOfShots: 10,
        range: 'Stand',
        setup: 'Factory / Weapon / Optic',
      },
    ]),
    isLoading: ref(false),
    isError: ref(false),
  }),
}))
vi.mock('quasar', async (importOriginal) => ({
  ...(await importOriginal<typeof import('quasar')>()),
  useQuasar: () => ({ notify: mocks.notify }),
}))

const i18n = createI18n({
  legacy: false,
  locale: 'fr',
  messages: {
    fr: {
      add: 'Ajouter',
      remove: 'Supprimer',
      cancel: 'Annuler',
      confirm: 'Confirmer',
      stock: {
        selectRow: 'Sélectionner {name}',
        updateBoxQuantity: 'Modifier le nombre de boîtes',
        removeDialog: 'Confirmer suppression',
        removeError: 'Erreur suppression',
        removeSuccess: 'Stock supprimé',
      },
    },
  },
  missingWarn: false,
})

function render(props: { stock?: string; caliber?: string } = {}) {
  return mount(StockTableView, {
    props,
    attachTo: document.body,
    global: {
      plugins: [Quasar, i18n],
      stubs: {
        StockFormView: true,
        StockAmmoWidget: true,
        RouteBreadcrumbs: true,
        QBtn: false,
      },
    },
  })
}

function button(text: string) {
  return [...document.body.querySelectorAll('button')].find((item) =>
    item.textContent?.includes(text),
  )
}

describe('stock deletion', () => {
  beforeEach(() => {
    mocks.mutate.mockReset()
    mocks.notify.mockReset()
    pending.value = false
    mocks.stocks = []
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  const stock = (id: number, caliber: string, boxQuantity: number, boxPackaging: number) => ({
    id,
    boxQuantity,
    boxPackaging,
    quantityOutOfBox: 0,
    ammunition: { id, name: `n${id}`, factory: { name: 'F' }, caliber: { name: caliber } },
  })
  const order = (wrapper: ReturnType<typeof render>) =>
    wrapper
      .findAll('[role="checkbox"]')
      .map((box) => box.attributes('aria-label')!.match(/n\d/)![0])

  it('sorts by caliber, box quantity and total quantity', async () => {
    mocks.stocks = [stock(1, '9mm', 10, 20), stock(2, '.308', 9, 100), stock(3, '.22', 100, 1)]
    const wrapper = render()
    for (const [index, expected] of [
      ['n3', 'n2', 'n1'],
      ['n2', 'n1', 'n3'],
      ['n3', 'n1', 'n2'],
    ].entries()) {
      await wrapper.findAll('thead th button')[index]!.trigger('click')
      expect(order(wrapper)).toEqual(expected)
    }
    expect(wrapper.findAll('thead th button')).toHaveLength(3)
    wrapper.unmount()
  })

  it('filters by caliber and drops the selection', async () => {
    mocks.stocks = [stock(1, '9mm', 1, 1), stock(2, '.308', 1, 1)]
    const wrapper = render()
    await wrapper.find('.q-checkbox').trigger('click')
    const select = wrapper.findComponent({ name: 'QSelect' })
    select.vm.$emit('update:modelValue', '.308')
    await flushPromises()
    expect(order(wrapper)).toEqual(['n2'])
    expect(button('Supprimer')).toBeUndefined()

    select.vm.$emit('update:modelValue', null)
    await flushPromises()
    expect(order(wrapper)).toEqual(['n1', 'n2'])
    wrapper.unmount()
  })

  it('ouvre le stock filtre sur le calibre demande', async () => {
    mocks.stocks = [stock(1, '9mm', 1, 1), stock(2, '.308', 1, 1)]
    const wrapper = render({ caliber: '.308' })
    await flushPromises()
    expect(order(wrapper)).toEqual(['n2'])
    wrapper.unmount()
  })

  it('shows linked sessions in the expanded stock row', async () => {
    const wrapper = render()
    await wrapper.find('button[aria-expanded]').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Factory / Weapon / Optic')
    expect(wrapper.text()).toContain('Stand')
    wrapper.unmount()
  })

  it('reopens the originating stock row', async () => {
    const wrapper = render({ stock: '1' })
    await flushPromises()
    expect(wrapper.find('button[aria-expanded]').attributes('aria-expanded')).toBe('true')
    expect(wrapper.text()).toContain('Factory / Weapon / Optic')
    wrapper.unmount()
  })

  it('keeps the existing table and cancels without deleting', async () => {
    const wrapper = render()
    expect(button('Ajouter')).toBeDefined()
    expect(button('Supprimer')).toBeUndefined()
    expect(wrapper.text()).toContain('105')
    await wrapper.find('.q-checkbox').trigger('click')
    button('Supprimer')!.click()
    await flushPromises()
    expect(document.body.textContent).toContain('Confirmer suppression')
    button('Annuler')!.click()
    await flushPromises()
    expect(mocks.mutate).not.toHaveBeenCalled()
    expect(mocks.notify).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('names the selection control with its ammunition', () => {
    const wrapper = render()
    expect(wrapper.find('[role="checkbox"]').attributes('aria-label')).toBe(
      'Sélectionner Factory - Ammo - 320 m/s',
    )
    wrapper.unmount()
  })

  it('opens the stock editor from a named button', async () => {
    const wrapper = render()
    await wrapper.find('button[aria-label="2 - Modifier le nombre de boîtes"]').trigger('click')
    await flushPromises()
    expect(document.body.querySelector('.q-menu input')).not.toBeNull()
    wrapper.unmount()
  })

  it('deletes the selected row and notifies success', async () => {
    const wrapper = render()
    await wrapper.find('.q-checkbox').trigger('click')
    button('Supprimer')!.click()
    await flushPromises()
    button('Confirmer')!.click()
    await flushPromises()
    expect(mocks.mutate).toHaveBeenCalledWith(1, expect.any(Object))
    mocks.mutate.mock.calls[0]![1].onSuccess()
    await flushPromises()
    expect(button('Supprimer')).toBeUndefined()
    expect(mocks.notify).toHaveBeenCalledWith({ type: 'positive', message: 'Stock supprimé' })
    wrapper.unmount()
  })

  it('notifies errors and keeps the selected row', async () => {
    const wrapper = render()
    await wrapper.find('.q-checkbox').trigger('click')
    button('Supprimer')!.click()
    await flushPromises()
    button('Confirmer')!.click()
    await flushPromises()
    mocks.mutate.mock.calls[0]![1].onError()
    await flushPromises()
    expect(mocks.notify).toHaveBeenCalledWith({ type: 'negative', message: 'Erreur suppression' })
    expect(button('Supprimer')).toBeDefined()
    expect(wrapper.text()).toContain('105')
    wrapper.unmount()
  })

  it('disables the delete button while a deletion is pending', async () => {
    const wrapper = render()
    await wrapper.find('.q-checkbox').trigger('click')
    pending.value = true
    await flushPromises()
    expect(button('Supprimer')?.disabled).toBe(true)
    wrapper.unmount()
  })
})
