import { mount, flushPromises } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ShootingPracticeHistory from '../ShootingPraticeHisotryTableComponent.vue'

const mocks = vi.hoisted(() => ({ mutate: vi.fn(), notify: vi.fn() }))
vi.mock('@/composables/useShootingPractice.ts', () => ({
  useDeleteShootingPracticeMutation: () => ({ mutate: mocks.mutate, isPending: ref(false) }),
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
      practice: {
        removeDialog: 'Confirmer suppression',
        removeError: 'Erreur suppression',
        removeSuccess: 'Séance supprimée',
      },
    },
  },
  missingWarn: false,
})

const practices = [
  { id: 1, range: 'A', numberOfShots: 10, distance: 100, ammunition: 'X' },
  { id: 2, range: 'B', numberOfShots: 20, distance: 200, ammunition: 'Y' },
]

function render() {
  return mount(ShootingPracticeHistory, {
    attachTo: document.body,
    props: {
      shootingPractices: practices as never,
      isLoading: false,
      caliberId: 1,
      userSetupId: 1,
      weaponId: 1,
      userSubId: 'owner',
    },
    global: {
      plugins: [Quasar, i18n],
      stubs: { ShootingPracticeForm: true, ShootinPracticeExpandComposant: true },
    },
  })
}

function button(text: string) {
  return [...document.body.querySelectorAll('button')].find((item) =>
    item.textContent?.includes(text),
  )
}

describe('shooting practice deletion', () => {
  beforeEach(() => {
    mocks.mutate.mockReset()
    mocks.notify.mockReset()
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('only shows delete for one selection, and cancellation does not delete', async () => {
    const wrapper = render()
    expect(button('Supprimer')).toBeUndefined()
    await wrapper.findAll('.q-checkbox')[0]!.trigger('click')
    expect(button('Supprimer')).toBeDefined()
    await wrapper.findAll('.q-checkbox')[1]!.trigger('click')
    button('Supprimer')!.click()
    await flushPromises()
    expect(document.body.textContent).toContain('Confirmer suppression')
    button('Annuler')!.click()
    await flushPromises()
    expect(mocks.mutate).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('deletes the selected row and clears selection after success', async () => {
    const wrapper = render()
    await wrapper.findAll('.q-checkbox')[0]!.trigger('click')
    await wrapper.findAll('.q-checkbox')[1]!.trigger('click')
    button('Supprimer')!.click()
    await flushPromises()
    button('Confirmer')!.click()
    await flushPromises()
    expect(mocks.mutate).toHaveBeenCalledWith(2, expect.any(Object))
    mocks.mutate.mock.calls[0]![1].onSuccess()
    await flushPromises()
    expect(button('Supprimer')).toBeUndefined()
    expect(mocks.notify).toHaveBeenCalledWith({
      type: 'positive',
      message: 'Séance supprimée',
    })
    wrapper.unmount()
  })

  it('notifies errors and keeps the selected row', async () => {
    const wrapper = render()
    await wrapper.findAll('.q-checkbox')[0]!.trigger('click')
    button('Supprimer')!.click()
    await flushPromises()
    button('Confirmer')!.click()
    await flushPromises()
    mocks.mutate.mock.calls[0]![1].onError()
    await flushPromises()
    expect(mocks.notify).toHaveBeenCalledWith({
      type: 'negative',
      message: 'Erreur suppression',
    })
    expect(button('Supprimer')).toBeDefined()
    wrapper.unmount()
  })

  it('keeps the details expandable', async () => {
    const wrapper = render()
    const expand = wrapper.find('button[aria-expanded]')
    await expand.trigger('click')
    expect(expand.attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('shootin-practice-expand-composant-stub').exists()).toBe(true)
    wrapper.unmount()
  })
})
