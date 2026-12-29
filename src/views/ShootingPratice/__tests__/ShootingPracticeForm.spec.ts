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
  useCreateShootingPracticeMutation: () => ({ mutate: vi.fn(), isPending: ref(false) }),
  useImportShootingShotsMutation: () => ({ mutateAsync: vi.fn() }),
  useDeleteShootingPracticeMutation: () => ({ mutate: vi.fn(), isPending: ref(false) }),
}))
vi.mock('@/composables/useStock.ts', () => ({
  useStocks: () => ({ data: ref([]), isLoading: ref(false), isError: ref(false) }),
}))

const i18n = createI18n({
  legacy: false,
  locale: 'fr',
  messages: { fr, en },
  missingWarn: false,
  fallbackWarn: false,
})

describe('shooting practice creation precision', () => {
  it.each([fr, en])('groups the session fields with translated legends', (locale) => {
    i18n.global.locale.value = locale === fr ? 'fr' : 'en'
    const wrapper = mount(ShootingPracticeForm, {
      props: { caliberId: 1, userSetupId: 1, weaponId: 1, userSubId: 'owner' },
      global: { plugins: [Quasar, i18n] },
    })
    const sections = wrapper.findAll('fieldset')
    const fields = (index: number) => [
      ...wrapper
        .findAllComponents(QInput)
        .filter((field) => sections[index]!.element.contains(field.element))
        .map((field) => field.props('label')),
      ...wrapper
        .findAllComponents(QSelect)
        .filter((field) => sections[index]!.element.contains(field.element))
        .map((field) => field.props('label')),
    ]
    expect(sections.map((section) => section.get('legend').text())).toEqual([
      locale.practice.ammunitionSection,
      locale.practice.sessionSection,
      locale.practice.weatherSection,
      locale.practice.windSection,
      locale.practice.correctionsSection,
      locale.practice.resultsSection,
      locale.practice.notesSection,
    ])
    expect(fields(1)).toEqual(
      expect.arrayContaining([
        locale.practice.formLabels.shootingAt,
        locale.practice.formLabels.range,
        locale.practice.formLabels.distance,
      ]),
    )
    expect(fields(2)).toEqual([
      locale.practice.formLabels.temperature,
      locale.practice.formLabels.humidity,
      locale.practice.formLabels.pressure,
    ])
    expect(fields(3)).toEqual(
      expect.arrayContaining([locale.practice.windDirection, locale.practice.windSpeed]),
    )
    expect(fields(4)).toEqual([
      locale.practice.formLabels.elevationCorrection,
      locale.practice.formLabels.driftCorrection,
      locale.setup.zeroingDistance,
    ])
    expect(fields(5)).toEqual([
      locale.practice.spread,
      locale.practice.standardDeviation,
      locale.practice.minAmmoSpeed,
      locale.practice.maxAmmoSpeed,
      locale.practice.averageSpeed,
    ])
    expect(fields(6)).toEqual([locale.practice.notes])
    wrapper.unmount()
    i18n.global.locale.value = 'fr'
  })

  it('prefills the session from an imported file and clears it on reset', async () => {
    const wrapper = mount(ShootingPracticeForm, {
      props: { caliberId: 1, userSetupId: 1, weaponId: 1, userSubId: 'owner' },
      global: { plugins: [Quasar, i18n] },
    })
    const value = (label: string) =>
      wrapper
        .findAllComponents(QInput)
        .find((field) => field.props('label') === label)!
        .props('modelValue')
    const shot = { number: 1, speed: 341, deviation: 0, time: '', cleanBore: '' }
    wrapper.findComponent({ name: 'XeroImportButton' }).vm.$emit('imported', {
      shootingAt: '2026-12-19T15:39',
      averageSpeed: 330.5,
      standardDeviation: 3.4,
      spread: 17.5,
      minAmmoSpeed: 323.5,
      maxAmmoSpeed: 341,
      shots: [{ ...shot, coldBore: '', note: '' }],
    })
    await flushPromises()
    expect(value(fr.practice.averageSpeed)).toBe(330.5)
    expect(value(fr.practice.formLabels.numberOfShots)).toBe(1)
    expect(value(fr.practice.formLabels.shootingAt)).toBe('2026-12-19T15:39')
    expect(wrapper.text()).toContain('1 tirs importés')
    expect(value(fr.practice.notes)).toBe(fr.practice.importNote)

    await wrapper.find('form').trigger('reset')
    await flushPromises()
    expect(value(fr.practice.averageSpeed)).toBe(0)
    expect(wrapper.text()).not.toContain('tirs importés')
    wrapper.unmount()
  })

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
      locale.setup.zeroingDistance,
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
    ['Distance de zérotage (m)', '0', false],
    ['Distance de zérotage (m)', '50', true],
    ['Correction élévation en clics', '-3', true],
    ['Correction dérive en clics', '-2', true],
    ['Correction dérive en clics', '1.5', false],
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

  it('prefills the setup distance and preserves edits when the setup refreshes', async () => {
    const wrapper = mount(ShootingPracticeForm, {
      props: {
        caliberId: 1,
        userSetupId: 1,
        weaponId: 1,
        userSubId: 'owner',
        zeroingDistance: 100,
      },
      global: { plugins: [Quasar, i18n] },
    })
    const input = wrapper
      .findAllComponents(QInput)
      .find((field) => field.props('label') === fr.setup.zeroingDistance)!
    expect(input.props('modelValue')).toBe(100)
    await input.find('input').setValue('50')
    await wrapper.setProps({ zeroingDistance: 200 })
    expect(input.props('modelValue')).toBe(50)
    wrapper.unmount()
  })
})
