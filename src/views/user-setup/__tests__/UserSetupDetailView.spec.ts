import { flushPromises, mount } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { ref } from 'vue'
import { createI18n } from 'vue-i18n'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import en from '@/i18n/locale/en.json'
import fr from '@/i18n/locale/fr.json'
import RouteBreadcrumbs from '@/components/navigation/RouteBreadcrumbs.vue'
import UserSetupDetailView from '../UserSetupDetailView.vue'

const mocks = vi.hoisted(() => ({ update: vi.fn(), notify: vi.fn() }))
vi.mock('@/composables/useUserSetup.ts', () => ({
  useUpdateSetupZeroingDistanceMutation: () => ({
    mutateAsync: mocks.update,
    isPending: ref(false),
  }),
  useUserSetupQueryById: () => ({
    data: ref({
      weapon: {
        id: 1,
        name: 'Model A',
        factory: { name: 'Factory A' },
        caliber: { id: 2, name: 'Caliber A' },
        barrelLength: 24,
        strips: '1:10',
      },
      optic: {
        name: 'Model B',
        factory: { name: 'Factory B' },
        minZoom: 5,
        lensDiameter: 50,
        focalPlan: 'FFP',
        opticUnit: 'MRAD',
        clickValue: '0.1',
      },
      totalShots: 100,
      zeroingDistance: 50,
      shootingHPractice: [],
      userSubId: 'user',
    }),
    isLoading: ref(false),
    isError: ref(false),
    isSuccess: ref(true),
  }),
}))
vi.mock('quasar', async (importOriginal) => ({
  ...(await importOriginal<typeof import('quasar')>()),
  useQuasar: () => ({ notify: mocks.notify, screen: { width: 1440 } }),
}))

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})
afterEach(() => vi.unstubAllGlobals())

describe('setup detail translations', () => {
  it('updates the setup distance and reports errors', async () => {
    mocks.update.mockReset().mockResolvedValue({})
    mocks.notify.mockReset()
    const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr, en } })
    const wrapper = mount(UserSetupDetailView, {
      attachTo: document.body,
      props: { id: '1' },
      global: {
        plugins: [Quasar, i18n],
        stubs: { ShootingPraticeHisotryTableComponent: true, RouteBreadcrumbs: true },
      },
    })
    await wrapper.get(`button[aria-label="${fr.setup.updateZeroingDistance}"]`).trigger('click')
    await flushPromises()
    const input = document.body.querySelector<HTMLInputElement>('.q-menu input')!
    expect(input).not.toBeNull()
    input.value = '100'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await flushPromises()
    ;[...document.body.querySelectorAll('button')]
      .find((button) => button.textContent?.includes(fr.validate))!
      .click()
    await flushPromises()
    expect(mocks.update).toHaveBeenCalledWith({ id: 1, zeroingDistance: 100 })
    const popup = wrapper.getComponent({ name: 'QPopupEdit' })
    popup.vm.$emit('save', 0)
    await flushPromises()
    expect(mocks.update).toHaveBeenCalledTimes(1)
    expect(mocks.notify).toHaveBeenLastCalledWith({
      type: 'negative',
      message: fr.setup.zeroingDistanceInvalid,
    })
    mocks.update.mockRejectedValueOnce(new Error('network'))
    popup.vm.$emit('save', 200)
    await flushPromises()
    expect(mocks.notify).toHaveBeenLastCalledWith({
      type: 'negative',
      message: fr.setup.zeroingDistanceError,
    })
    wrapper.unmount()
  })

  it.each([
    [
      'fr',
      [
        'Arme',
        'Marque',
        'Modèle',
        'Calibre',
        'Caractéristiques',
        'Canon',
        'pouces',
        'Pas de rayure',
        'Coups tirés',
        'Optique',
        'Lunette',
        'Plan focal',
        'Graduation',
        'Valeur du clic',
      ],
    ],
    [
      'en',
      [
        'Weapon',
        'Brand',
        'Model',
        'Caliber',
        'Characteristics',
        'Barrel',
        'inches',
        'Rifling twist',
        'Shots fired',
        'Optic',
        'Scope',
        'Focal plane',
        'Graduation',
        'Click value',
      ],
    ],
  ])('renders labels and setup values in %s', (locale, labels) => {
    const i18n = createI18n({ legacy: false, locale, messages: { fr, en } })
    const wrapper = mount(UserSetupDetailView, {
      props: { id: '1' },
      global: {
        plugins: [Quasar, i18n],
        stubs: { ShootingPraticeHisotryTableComponent: true, RouteBreadcrumbs: true },
      },
    })

    for (const label of labels) expect(wrapper.text()).toContain(label)
    expect(wrapper.getComponent(RouteBreadcrumbs).props('currentLabel')).toBe('Model A')
    for (const value of [
      'Factory A',
      'Model A',
      'Caliber A',
      '24',
      '1:10',
      '100',
      'Factory B',
      'Model B',
      'FFP',
      'MRAD',
      '0.1',
    ]) {
      expect(wrapper.text()).toContain(value)
    }
    wrapper.unmount()
  })
})
