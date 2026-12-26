import { flushPromises, mount } from '@vue/test-utils'
import { QInput, QSelect, QToggle, Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import en from '@/i18n/locale/en.json'
import ShootingPracticeForm from '../ShootingPracticeForm.vue'

vi.mock('@/composables/useAmmunition.ts', () => ({
  useAmmunitionsQuery: () => ({
    data: ref(
      [320, 321].map((initialSpeed) => ({
        id: initialSpeed,
        name: 'Model',
        initialSpeed,
        factory: { id: 1, name: 'Factory' },
        caliber: { id: 2, name: 'Caliber', reference: 'C' },
        weight: 40,
        ballisticCoefficient: 0.123,
      })),
    ),
    isError: ref(false),
    isLoading: ref(false),
  }),
}))
vi.mock('@/composables/useShootingPractice.ts', () => ({
  useCreateShootingPracticeMutation: () => ({ mutate: vi.fn() }),
}))
vi.mock('@/composables/useStock.ts', () => ({
  useStocks: () => ({ data: ref([]) }),
}))

const i18n = createI18n({
  legacy: false,
  locale: 'fr',
  messages: { fr, en },
  missingWarn: false,
  fallbackWarn: false,
})

describe('shooting practice creation precision', () => {
  it('updates input labels and stock toggle when the language changes', async () => {
    i18n.global.locale.value = 'fr'
    const wrapper = mount(ShootingPracticeForm, {
      props: { caliberId: 1, userSetupId: 1, weaponId: 1, userSubId: 'owner' },
      global: { plugins: [Quasar, i18n] },
    })
    const labels = () => [
      ...wrapper.findAllComponents(QInput).map((field) => field.props('label')),
      ...wrapper.findAllComponents(QSelect).map((field) => field.props('label')),
    ]
    const expectedLabels = (locale: typeof fr | typeof en) => [
      locale.practice.formLabels.ammunition,
      locale.practice.formLabels.range,
      locale.practice.formLabels.distance,
      locale.practice.formLabels.numberOfShots,
      locale.practice.formLabels.shootingAt,
      locale.practice.formLabels.temperature,
      locale.practice.formLabels.humidity,
      locale.practice.formLabels.pressure,
      locale.practice.windDirection,
      locale.practice.windSpeed,
      locale.practice.formLabels.elevationCorrection,
      locale.practice.formLabels.driftCorrection,
      locale.practice.spread,
      locale.practice.standardDeviation,
      locale.practice.minAmmoSpeed,
      locale.practice.maxAmmoSpeed,
      locale.practice.notes,
    ]

    expect(labels()).toEqual(expect.arrayContaining(expectedLabels(fr)))
    expect(wrapper.findComponent(QToggle).props('label')).toBe(fr.practice.formLabels.onlyInStock)
    i18n.global.locale.value = 'en'
    await wrapper.vm.$nextTick()
    expect(labels()).toEqual(expect.arrayContaining(expectedLabels(en)))
    expect(wrapper.findComponent(QToggle).props('label')).toBe(en.practice.formLabels.onlyInStock)
    await wrapper.findComponent(QToggle).trigger('click')
    expect(wrapper.findComponent(QToggle).props('label')).toBe(en.practice.formLabels.allAmmunition)
    i18n.global.locale.value = 'fr'
    await wrapper.vm.$nextTick()
    expect(wrapper.findComponent(QToggle).props('label')).toBe(fr.practice.formLabels.allAmmunition)
    wrapper.unmount()
  })

  it('distinguishes ammunition variants by speed', async () => {
    const wrapper = mount(ShootingPracticeForm, {
      attachTo: document.body,
      props: { caliberId: 1, userSetupId: 1, weaponId: 1, userSubId: 'owner' },
      global: { plugins: [Quasar, i18n] },
    })
    await wrapper.findComponent(QSelect).find('.q-field__control').trigger('click')
    await flushPromises()
    expect(document.body.textContent).toContain('Factory - Model - 320 m/s')
    expect(document.body.textContent).toContain('Factory - Model - 321 m/s')
    wrapper.unmount()
  })

  it.each([
    ['Température (°C)', '20.25', true],
    ['Température (°C)', '20.255', false],
    ['Humidité (%)', '60', true],
    ['Humidité (%)', '60.5', false],
    ['Pression (hPa)', '1013.25', true],
    ['Vitesse du vent', '2.75', true],
    ['Vitesse du vent', '-2', false],
  ])('validates %s value %s', async (label, value, valid) => {
    const wrapper = mount(ShootingPracticeForm, {
      props: { caliberId: 1, userSetupId: 1, weaponId: 1, userSubId: 'owner' },
      global: { plugins: [Quasar, i18n] },
    })
    const input = wrapper
      .findAllComponents({ name: 'QInput' })
      .find((item) => item.props('label') === label)!
    await input.find('input').setValue(value)
    const result = await (
      input.vm as unknown as { validate: () => boolean | Promise<boolean> }
    ).validate()
    expect(result).toBe(valid)
    wrapper.unmount()
  })
})
