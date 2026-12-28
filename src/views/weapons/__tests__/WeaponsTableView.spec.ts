import { flushPromises, mount } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import WeaponsTableView from '../WeaponsTableView.vue'

const mocks = vi.hoisted(() => ({ update: vi.fn(), remove: vi.fn(), notify: vi.fn() }))
const authenticated = ref(false)
const roles = ref<string[]>([])
const pending = ref(false)
const row = {
  id: 1,
  name: 'Model',
  barrelLength: 20,
  strips: '1/10',
  factory: { id: 1, name: 'Factory' },
  caliber: { id: 2, name: 'Caliber', reference: 'C' },
}

vi.mock('@josempgon/vue-keycloak', () => ({
  useKeycloak: () => ({ isAuthenticated: authenticated, roles }),
}))
vi.mock('@/composables/useWeapons.ts', () => ({
  useWeaponsQuery: () => ({ data: ref([row]), isLoading: ref(false) }),
  useWeaponMutations: () => ({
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
  return mount(WeaponsTableView, {
    attachTo: document.body,
    global: { plugins: [Quasar, i18n], stubs: { WeaponFormView: true, RouteBreadcrumbs: true } },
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

describe('weapon table', () => {
  beforeEach(() => {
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

  it('lets visitors read details but not edit or select', async () => {
    const wrapper = render()
    await expand(wrapper)
    expect(wrapper.text()).toContain('20')
    expect(wrapper.text()).toContain('1/10')
    expect(button('Ajouter')).toBeUndefined()
    expect(wrapper.find('[role="checkbox"]').exists()).toBe(false)
    expect(wrapper.find('button[aria-label^="Longueur du canon"]').exists()).toBe(false)
    wrapper.unmount()
  })

  it('opens the creation dialog only for an admin', async () => {
    authenticated.value = true
    roles.value = ['MTB_ADMIN']
    const wrapper = render()
    button('Ajouter')!.click()
    await flushPromises()
    expect(document.body.querySelector('[aria-label="Nouveau modèle d\'arme"]')).not.toBeNull()
    wrapper.unmount()
  })

  it('updates only the edited field', async () => {
    authenticated.value = true
    roles.value = ['MTB_ADMIN']
    mocks.update.mockResolvedValue(row)
    const wrapper = render()
    await expand(wrapper)
    await wrapper.find('button[aria-label="Longueur du canon (pouces) : 20"]').trigger('click')
    await flushPromises()
    const input = document.body.querySelector<HTMLInputElement>('.q-menu input')!
    input.value = '24.5'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await flushPromises()
    button('Valider')!.click()
    await flushPromises()
    expect(mocks.update).toHaveBeenCalledWith({ id: 1, weapon: { barrelLength: 24.5 } })
    expect(mocks.notify).toHaveBeenCalledWith({
      type: 'positive',
      message: fr.weapon.updateSuccess,
    })
    wrapper.unmount()
  })

  it('reports a blocked deletion and keeps the selected model', async () => {
    authenticated.value = true
    roles.value = ['MTB_ADMIN']
    mocks.remove.mockRejectedValue({
      isAxiosError: true,
      response: { data: { message: 'error.weapon.inUse' } },
    })
    const wrapper = render()
    await wrapper.find('.q-checkbox').trigger('click')
    button('Supprimer')!.click()
    await flushPromises()
    button('Confirmer')!.click()
    await flushPromises()
    expect(mocks.remove).toHaveBeenCalledWith(1)
    expect(mocks.notify).toHaveBeenCalledWith({ type: 'negative', message: fr.weapon.inUse })
    expect(button('Supprimer')).toBeDefined()
    wrapper.unmount()
  })

  it('clears the selection after successful deletion', async () => {
    authenticated.value = true
    roles.value = ['MTB_ADMIN']
    mocks.remove.mockResolvedValue({ id: 1, deleted: true })
    const wrapper = render()
    await wrapper.find('.q-checkbox').trigger('click')
    button('Supprimer')!.click()
    await flushPromises()
    button('Confirmer')!.click()
    await flushPromises()
    expect(button('Supprimer')).toBeUndefined()
    expect(mocks.notify).toHaveBeenCalledWith({
      type: 'positive',
      message: fr.weapon.removeSuccess,
    })
    wrapper.unmount()
  })

  it('removes admin actions if the realm role is revoked', async () => {
    authenticated.value = true
    roles.value = ['MTB_ADMIN']
    const wrapper = render()
    await expand(wrapper)
    expect(button('Ajouter')).toBeDefined()
    roles.value = []
    await flushPromises()
    expect(button('Ajouter')).toBeUndefined()
    expect(wrapper.find('[role="checkbox"]').exists()).toBe(false)
    expect(wrapper.find('button[aria-label^="Longueur du canon"]').exists()).toBe(false)
    wrapper.unmount()
  })
})
