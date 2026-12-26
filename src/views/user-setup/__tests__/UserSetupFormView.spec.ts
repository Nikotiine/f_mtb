import { flushPromises, mount } from '@vue/test-utils'
import { QSelect, Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import en from '@/i18n/locale/en.json'
import UserSetupFormView from '../UserSetupFormView.vue'

vi.mock('@/composables/useWeapons.ts', () => ({
  useWeaponsQuery: () => ({
    data: ref(
      [20, 24].map((barrelLength) => ({
        id: barrelLength,
        name: 'Model',
        barrelLength,
        strips: '1/10',
        factory: { id: 1, name: 'Factory' },
        caliber: { id: 2, name: 'Caliber', reference: 'C' },
      })),
    ),
    isLoading: ref(false),
    isError: ref(false),
  }),
}))
vi.mock('@/composables/useOptics.ts', () => ({
  useOpticsQuery: () => ({ data: ref([]), isLoading: ref(false), isError: ref(false) }),
}))
vi.mock('@/composables/useUserSetup.ts', () => ({
  useUserSetupMutation: () => ({ mutate: vi.fn() }),
}))

describe('setup weapon selection', () => {
  it.each([
    ['fr', fr],
    ['en', en],
  ])('shows translated validation messages in %s', async (locale, messages) => {
    const i18n = createI18n({ legacy: false, locale, messages: { fr, en }, missingWarn: false })
    const wrapper = mount(UserSetupFormView, {
      global: { plugins: [Quasar, i18n] },
    })
    for (const select of wrapper.findAllComponents(QSelect)) {
      await select.vm.validate()
    }
    await flushPromises()
    expect(wrapper.text()).toContain(messages.setup.weaponRequired)
    expect(wrapper.text()).toContain(messages.setup.opticRequired)
    wrapper.unmount()
  })

  it('distinguishes models with the same name and different lengths', async () => {
    const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr } })
    const wrapper = mount(UserSetupFormView, {
      attachTo: document.body,
      global: { plugins: [Quasar, i18n] },
    })
    await wrapper.findComponent(QSelect).find('.q-field__control').trigger('click')
    await flushPromises()
    expect(document.body.textContent).toContain('Factory - Model - Caliber - 20″')
    expect(document.body.textContent).toContain('Factory - Model - Caliber - 24″')
    wrapper.unmount()
  })
})
