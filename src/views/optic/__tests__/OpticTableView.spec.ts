import { flushPromises, mount } from '@vue/test-utils'
import { QDrawer, Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import OpticTableView from '../OpticTableView.vue'

const mocks = vi.hoisted(() => ({
  update: vi.fn<(...args: unknown[]) => unknown>(),
  remove: vi.fn<(...args: unknown[]) => unknown>(),
  notify: vi.fn<(...args: unknown[]) => unknown>(),
}))
const authenticated = ref(false)
const roles = ref<string[]>([])
const pending = ref(false)
const row = {
  id: 1,
  name: 'Strike',
  factory: { id: 1, name: 'Vortex' },
  minZoom: 3,
  maxZoom: 12,
  bodyDiameter: 30,
  lensDiameter: 50,
  maxElevation: 70,
  maxDrift: 40,
  opticUnit: 'MRAD',
  focalPlan: 'FFP',
  clickValue: '0.1',
}
vi.mock('@josempgon/vue-keycloak', () => ({
  useKeycloak: () => ({ isAuthenticated: authenticated, roles }),
}))
vi.mock('vue-router', () => ({ onBeforeRouteLeave: vi.fn<(...args: unknown[]) => unknown>() }))
vi.mock('@/composables/useFactory.ts', () => ({
  useFactory: () => ({ data: ref([{ id: 1, name: 'Vortex' }]) }),
}))
vi.mock('@/composables/useOptics.ts', () => ({
  useOpticsQuery: () => ({ data: ref([row]), isLoading: ref(false) }),
  useUpdateOpticMutation: () => ({ mutateAsync: mocks.update, isPending: pending }),
  useRemoveOpticMutation: () => ({ mutateAsync: mocks.remove, isPending: pending }),
}))
vi.mock('quasar', async (importOriginal) => ({
  ...(await importOriginal<typeof import('quasar')>()),
  useQuasar: () => ({ notify: mocks.notify, screen: { width: 1280 } }),
}))
const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr } })
function render() {
  return mount(OpticTableView, {
    attachTo: document.body,
    global: {
      plugins: [Quasar, i18n],
      stubs: { OpticFormView: true, RouteBreadcrumbs: true },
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
async function edit(wrapper: ReturnType<typeof render>, label: string, value: string) {
  await wrapper.find(`button[aria-label="${label}"]`).trigger('click')
  await flushPromises()
  const input = document.body.querySelector<HTMLInputElement>('.q-menu input')!
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
  await flushPromises()
  button('Valider')!.click()
  await flushPromises()
}
function asAdmin() {
  authenticated.value = true
  roles.value = ['MTB_ADMIN']
}

describe('optic table', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
    authenticated.value = false
    roles.value = []
    pending.value = false
    mocks.update.mockReset()
    mocks.remove.mockReset()
    mocks.notify.mockReset()
  })
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('shows the computed zoom/lens column and read-only details to visitors', async () => {
    const wrapper = render()
    expect(wrapper.find('thead').text()).toContain(fr.optic.zoomLens)
    expect(wrapper.find('tbody').text()).toContain('3X12-50')
    await expand(wrapper)
    for (const value of ['Vortex', 'Strike', '30', '70', '40', 'MRAD', 'FFP', '0.1'])
      expect(wrapper.text()).toContain(value)
    expect(button('Ajouter')).toBeUndefined()
    expect(wrapper.find('[role="checkbox"]').exists()).toBe(false)
    expect(wrapper.find('button[aria-label="Nom : Strike"]').exists()).toBe(false)
    wrapper.unmount()
  })

  it('lets an admin patch only the edited field', async () => {
    asAdmin()
    mocks.update.mockResolvedValue(row)
    const wrapper = render()
    expect(button('Ajouter')).toBeDefined()
    await expand(wrapper)
    await edit(wrapper, 'Nom : Strike', ' Viper ')
    expect(mocks.update).toHaveBeenCalledWith({ id: 1, optic: { name: 'Viper' } })
    await edit(wrapper, 'Zoom maxi : 12', '16')
    expect(mocks.update).toHaveBeenLastCalledWith({ id: 1, optic: { maxZoom: 16 } })
    expect(mocks.notify).toHaveBeenCalledWith({ type: 'positive', message: fr.optic.updateSuccess })
    wrapper.unmount()
  })

  it('rejects invalid numbers and reports duplicates', async () => {
    asAdmin()
    const wrapper = render()
    await expand(wrapper)
    await edit(wrapper, 'Zoom mini : 3', '13')
    await edit(wrapper, 'Dérive max : 40', '1.5')
    expect(mocks.update).not.toHaveBeenCalled()
    expect(mocks.notify).toHaveBeenCalledWith({
      type: 'negative',
      message: fr.optic.invalidZoomRange,
    })
    expect(mocks.notify).toHaveBeenCalledWith({
      type: 'negative',
      message: fr.optic.invalidInteger,
    })
    mocks.update.mockRejectedValue({
      isAxiosError: true,
      response: { data: { message: 'error.optic.exist' } },
    })
    await edit(wrapper, "Valeur d'un clic : 0.1", '0.05')
    expect(mocks.notify).toHaveBeenCalledWith({ type: 'negative', message: fr.optic.duplicate })
    wrapper.unmount()
  })

  it('reports an in-use deletion', async () => {
    asAdmin()
    mocks.remove.mockRejectedValue({
      isAxiosError: true,
      response: { data: { message: 'error.optic.inUse' } },
    })
    const wrapper = render()
    await wrapper.find('.q-checkbox').trigger('click')
    button('Supprimer')!.click()
    await flushPromises()
    button('Confirmer')!.click()
    await flushPromises()
    expect(mocks.remove).toHaveBeenCalledWith(1)
    expect(mocks.notify).toHaveBeenCalledWith({ type: 'negative', message: fr.optic.inUse })
    wrapper.unmount()
  })

  it('opens the creation form in the drawer', async () => {
    asAdmin()
    const wrapper = render()
    const drawer = () => wrapper.getComponent(QDrawer)
    expect(drawer().props('modelValue')).toBe(false)
    button('Ajouter')!.click()
    await flushPromises()
    expect(drawer().props('modelValue')).toBe(true)
    expect(wrapper.find('optic-form-view-stub').exists()).toBe(true)
    wrapper.unmount()
  })

  it('hides admin actions when the role is revoked', async () => {
    asAdmin()
    const wrapper = render()
    expect(button('Ajouter')).toBeDefined()
    roles.value = []
    await flushPromises()
    expect(button('Ajouter')).toBeUndefined()
    expect(wrapper.find('[role="checkbox"]').exists()).toBe(false)
    wrapper.unmount()
  })
})
