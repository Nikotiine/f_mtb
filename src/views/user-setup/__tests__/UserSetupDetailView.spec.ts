import { mount } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { ref } from 'vue'
import { createI18n } from 'vue-i18n'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import en from '@/i18n/locale/en.json'
import fr from '@/i18n/locale/fr.json'
import RouteBreadcrumbs from '@/components/navigation/RouteBreadcrumbs.vue'
import UserSetupDetailView from '../UserSetupDetailView.vue'

vi.mock('@/composables/useUserSetup.ts', () => ({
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
      shootingHPractice: [],
      userSubId: 'user',
    }),
    isLoading: ref(false),
    isError: ref(false),
    isSuccess: ref(true),
  }),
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
