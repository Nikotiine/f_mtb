import { mount } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import ShootingPracticeForm from '../ShootingPracticeForm.vue'

vi.mock('@/composables/useAmmunition.ts', () => ({
  useAmmunitionsQuery: () => ({ data: ref([]), isError: ref(false), isLoading: ref(false) }),
}))
vi.mock('@/composables/useShootingPractice.ts', () => ({
  useCreateShootingPracticeMutation: () => ({ mutate: vi.fn() }),
}))

const i18n = createI18n({
  legacy: false,
  locale: 'fr',
  messages: {
    fr: {
      practice: { decimalRequired: 'Deux décimales maximum', integerRequired: 'Entier requis' },
    },
  },
  missingWarn: false,
  fallbackWarn: false,
})

describe('shooting practice creation precision', () => {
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
