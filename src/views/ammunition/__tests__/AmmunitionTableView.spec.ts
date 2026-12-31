import { flushPromises, mount } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import AmmunitionTableView from '../AmmunitionTableView.vue'

const mocks = vi.hoisted(() => ({ update: vi.fn(), remove: vi.fn(), notify: vi.fn() }))
const authenticated = ref(false)
const roles = ref<string[]>([])
const pending = ref(false)
const row = {
  id: 1,
  name: 'Model',
  initialSpeed: 320.5,
  weight: 40,
  ballisticCoefficient: 0.123,
  description: 'Description',
  factory: { id: 1, name: 'Factory' },
  caliber: { id: 2, name: 'Caliber', reference: 'C' },
}
let rows = [row]
vi.mock('@josempgon/vue-keycloak', () => ({
  useKeycloak: () => ({ isAuthenticated: authenticated, roles }),
}))
vi.mock('@/composables/useAmmunition.ts', () => ({
  useAmmunitionsQuery: () => ({ data: ref(rows), isLoading: ref(false) }),
  useAmmunitionMutations: () => ({
    update: { mutateAsync: mocks.update, isPending: pending },
    remove: { mutateAsync: mocks.remove, isPending: pending },
  }),
}))
vi.mock('quasar', async (importOriginal) => ({
  ...(await importOriginal<typeof import('quasar')>()),
  useQuasar: () => ({ notify: mocks.notify }),
}))
const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr } })
function render() {
  return mount(AmmunitionTableView, {
    attachTo: document.body,
    global: {
      plugins: [Quasar, i18n],
      stubs: { AmmunitionFormView: true, RouteBreadcrumbs: true },
    },
  })
}
function button(text: string) {
  return [...document.body.querySelectorAll('button')].find((item) =>
    item.textContent?.includes(text),
  )
}
async function expand(wrapper: ReturnType<typeof render>) {
  await wrapper.find('button[aria-label^="Afficher les détails"]').trigger('click')
  await flushPromises()
}

describe('ammunition table', () => {
  beforeEach(() => {
    authenticated.value = false
    roles.value = []
    pending.value = false
    mocks.update.mockReset()
    mocks.remove.mockReset()
    mocks.notify.mockReset()
    rows = [row]
  })
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('sorts by manufacturer or caliber, using the other as tie-breaker', async () => {
    const line = (id: number, factory: string, caliber: string) => ({
      ...row,
      id,
      name: `n${id}`,
      factory: { id, name: factory },
      caliber: { id, name: caliber, reference: 'C' },
    })
    rows = [line(1, 'RWS', '.308'), line(2, 'CCI', '9mm'), line(3, 'RWS', '.22 LR')]
    const wrapper = render()
    const names = () =>
      wrapper
        .findAll('tbody tr')
        .filter((tr) => tr.findAll('td').length > 1)
        .map((tr) => tr.findAll('td')[2]!.text())
    const header = (label: string) => wrapper.find(`button[aria-label="Trier par ${label}"]`)

    await header(fr.ammunition.factory).trigger('click')
    expect(names()).toEqual(['n2', 'n3', 'n1'])
    expect(wrapper.find('th[aria-sort="ascending"]').text()).toContain(fr.ammunition.factory)

    await header(fr.ammunition.caliber).trigger('click')
    expect(names()).toEqual(['n3', 'n1', 'n2'])
    await header(fr.ammunition.caliber).trigger('click')
    expect(names()).toEqual(['n2', 'n1', 'n3'])
    wrapper.unmount()
  })

  it('filters by manufacturer and caliber, dropping the selection', async () => {
    authenticated.value = true
    roles.value = ['MTB_ADMIN']
    const line = (id: number, factory: string, caliber: string) => ({
      ...row,
      id,
      name: `n${id}`,
      factory: { id, name: factory },
      caliber: { id, name: caliber, reference: 'C' },
    })
    rows = [line(1, 'RWS', '.308'), line(2, 'CCI', '9mm'), line(3, 'RWS', '9mm')]
    const wrapper = render()
    const names = () =>
      wrapper
        .findAll('tbody tr')
        .filter((tr) => tr.findAll('td').length > 1)
        .map((tr) => tr.findAll('td')[2]!.text())
    const [factory, caliber] = wrapper.findAllComponents({ name: 'QSelect' })

    await wrapper.find('.q-checkbox').trigger('click')
    factory!.vm.$emit('update:modelValue', 'RWS')
    await flushPromises()
    expect(names()).toEqual(['n1', 'n3'])
    expect(button('Supprimer')).toBeUndefined()

    caliber!.vm.$emit('update:modelValue', '9mm')
    await flushPromises()
    expect(names()).toEqual(['n3'])

    factory!.vm.$emit('update:modelValue', null)
    await flushPromises()
    expect(names()).toEqual(['n2', 'n3'])
    wrapper.unmount()
  })

  it('lets visitors read expanded details without admin controls', async () => {
    const wrapper = render()
    expect(wrapper.find('thead').text()).not.toContain(fr.ammunition.initialSpeed)
    expect(wrapper.find('thead').text()).not.toContain(fr.ammunition.description)
    await expand(wrapper)
    for (const value of ['320.5', '40', '0.123', 'Description'])
      expect(wrapper.text()).toContain(value)
    expect(button('Ajouter')).toBeUndefined()
    expect(wrapper.find('[role="checkbox"]').exists()).toBe(false)
    wrapper.unmount()
  })

  it('lets an admin edit one field and clear a description', async () => {
    authenticated.value = true
    roles.value = ['MTB_ADMIN']
    mocks.update.mockResolvedValue(row)
    const wrapper = render()
    await expand(wrapper)
    await wrapper.find('button[aria-label="Description : Description"]').trigger('click')
    await flushPromises()
    const input = document.body.querySelector<HTMLInputElement>('.q-menu input')!
    input.value = ''
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await flushPromises()
    button('Valider')!.click()
    await flushPromises()
    expect(mocks.update).toHaveBeenCalledWith({ id: 1, ammunition: { description: '' } })
    wrapper.unmount()
  })

  it('rejects invalid speed and reports an in-use deletion', async () => {
    authenticated.value = true
    roles.value = ['MTB_ADMIN']
    mocks.remove.mockRejectedValue({
      isAxiosError: true,
      response: { data: { message: 'error.ammunition.inUse' } },
    })
    const wrapper = render()
    await expand(wrapper)
    await wrapper.find('button[aria-label="Vitesse initiale : 320.5"]').trigger('click')
    await flushPromises()
    const input = document.body.querySelector<HTMLInputElement>('.q-menu input')!
    input.value = '320.55'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await flushPromises()
    button('Valider')!.click()
    await flushPromises()
    expect(mocks.update).not.toHaveBeenCalled()
    expect(mocks.notify).toHaveBeenCalledWith({
      type: 'negative',
      message: fr.ammunition.invalidSpeed,
    })
    await wrapper.find('.q-checkbox').trigger('click')
    button('Supprimer')!.click()
    await flushPromises()
    button('Confirmer')!.click()
    await flushPromises()
    expect(mocks.notify).toHaveBeenCalledWith({ type: 'negative', message: fr.ammunition.inUse })
    expect(button('Supprimer')).toBeDefined()
    wrapper.unmount()
  })

  it('hides admin actions when the role is revoked', async () => {
    authenticated.value = true
    roles.value = ['MTB_ADMIN']
    const wrapper = render()
    expect(button('Ajouter')).toBeDefined()
    roles.value = []
    await flushPromises()
    expect(button('Ajouter')).toBeUndefined()
    expect(wrapper.find('[role="checkbox"]').exists()).toBe(false)
    wrapper.unmount()
  })
})
