import { mount, flushPromises } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import UserSetupTableView from '../UserSetupTableView.vue'

const mocks = vi.hoisted(() => ({ update: vi.fn(), notify: vi.fn(), push: vi.fn() }))
vi.mock('@/composables/useUserSetup.ts', () => ({
  useUserSetupQuery: () => ({
    data: ref([{ id: 1, recordedShots: 100, totalShots: 150, weapon: { name: 'Arme exemple' } }]),
    isLoading: ref(false),
    isError: ref(false),
    isSuccess: ref(true),
  }),
  useUpdateSetupShotCountMutation: () => ({ mutateAsync: mocks.update }),
}))
vi.mock('vue-router', () => ({ useRouter: () => ({ push: mocks.push }) }))
vi.mock('quasar', async (importOriginal) => ({
  ...(await importOriginal<typeof import('quasar')>()),
  useQuasar: () => ({ notify: mocks.notify }),
}))

const i18n = createI18n({
  legacy: false,
  locale: 'fr',
  missingWarn: false,
  messages: {
    fr: {
      add: 'Ajouter',
      cancel: 'Annuler',
      validate: 'Valider',
      setup: {
        tableTitle: 'Configurations',
        viewDetails: 'Voir la configuration {name}',
        totalShots: 'Nombre de coups',
        updateShotCount: 'Modifier',
        shotCountInvalid: 'Valeur invalide',
        shotCountError: 'Erreur compteur',
      },
    },
  },
})

function render() {
  return mount(UserSetupTableView, {
    attachTo: document.body,
    global: { plugins: [Quasar, i18n], stubs: { UserSetupFormView: true, RouteBreadcrumbs: true } },
  })
}

async function openEditor(wrapper: ReturnType<typeof render>) {
  await wrapper.find('tbody td:last-child').trigger('click')
  await flushPromises()
}

function button(text: string) {
  return [...document.body.querySelectorAll('button')].find((item) =>
    item.textContent?.includes(text),
  )
}

async function changeValue(value: string) {
  const input = document.body.querySelector<HTMLInputElement>('.q-menu input')!
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
  await flushPromises()
}

describe('setup shot counter', () => {
  beforeEach(() => {
    mocks.update.mockReset().mockResolvedValue({})
    mocks.notify.mockReset()
    mocks.push.mockReset()
  })
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('displays the shot count in the last column', () => {
    const wrapper = render()
    expect(wrapper.find('thead th:last-child').text()).toBe('Nombre de coups')
    expect(wrapper.find('tbody td:last-child').text()).toBe('150')
    wrapper.unmount()
  })

  it('cancels without saving or navigating', async () => {
    const wrapper = render()
    await openEditor(wrapper)
    await changeValue('200')
    button('Annuler')!.click()
    await flushPromises()
    expect(mocks.update).not.toHaveBeenCalled()
    expect(mocks.push).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('150')
    wrapper.unmount()
  })

  it('saves a valid total without changing the displayed value optimistically', async () => {
    const wrapper = render()
    await openEditor(wrapper)
    await changeValue('200')
    button('Valider')!.click()
    await flushPromises()
    expect(mocks.update).toHaveBeenCalledWith({ id: 1, totalShots: 200 })
    expect(wrapper.text()).toContain('150')
    expect(mocks.notify).not.toHaveBeenCalled()
    expect(mocks.push).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('rejects equality and reports a server error without changing the total', async () => {
    const wrapper = render()
    await openEditor(wrapper)
    await changeValue('100')
    button('Valider')!.click()
    await flushPromises()
    expect(mocks.update).not.toHaveBeenCalled()
    expect(mocks.notify).toHaveBeenCalledWith({ type: 'negative', message: 'Valeur invalide' })
    mocks.update.mockRejectedValueOnce(new Error('network'))
    await openEditor(wrapper)
    await changeValue('101')
    button('Valider')!.click()
    await flushPromises()
    expect(mocks.notify).toHaveBeenCalledWith({ type: 'negative', message: 'Erreur compteur' })
    expect(wrapper.text()).toContain('150')
    wrapper.unmount()
  })

  it('keeps navigation on other cells', async () => {
    const wrapper = render()
    await wrapper.find('tbody td').trigger('click')
    expect(mocks.push).toHaveBeenCalledWith({ name: 'setup-detail', params: { id: 1 } })
    wrapper.unmount()
  })

  it('exposes keyboard-focusable controls for the setup and its round count', async () => {
    const wrapper = render()
    const details = wrapper.find('button[aria-label="Voir la configuration Arme exemple"]')
    expect(details.exists()).toBe(true)
    await details.trigger('click')
    expect(mocks.push).toHaveBeenCalledWith({ name: 'setup-detail', params: { id: 1 } })
    mocks.push.mockClear()
    await wrapper.find('button[aria-label="150 - Modifier"]').trigger('click')
    await flushPromises()
    expect(document.body.querySelector('.q-menu input')).not.toBeNull()
    expect(mocks.push).not.toHaveBeenCalled()
    wrapper.unmount()
  })
})
