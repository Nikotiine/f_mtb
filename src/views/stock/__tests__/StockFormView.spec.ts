import { flushPromises, mount } from '@vue/test-utils'
import { QSelect, Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import StockFormView from '../StockFormView.vue'

const mocks = vi.hoisted(() => ({ mutate: vi.fn() }))
const rows = [320, 321].map((initialSpeed) => ({
  id: initialSpeed,
  initialSpeed,
  name: 'Model',
  weight: 40,
  ballisticCoefficient: 0.123,
  factory: { id: 1, name: 'Factory' },
  caliber: { id: 2, name: 'Caliber', reference: 'C' },
}))
vi.mock('@/composables/useAmmunition.ts', () => ({
  useAmmunitionsQuery: () => ({ data: ref(rows), isLoading: ref(false), isError: ref(false) }),
}))
vi.mock('@/composables/useStock.ts', () => ({
  useCreateStockMutation: () => ({ mutate: mocks.mutate }),
}))

describe('stock ammunition variants', () => {
  it('displays the selected speed and submits the actual ammunition object', async () => {
    const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr } })
    const wrapper = mount(StockFormView, { global: { plugins: [Quasar, i18n] } })
    await wrapper.findComponent(QSelect).vm.$emit('update:modelValue', 321)
    await flushPromises()
    expect(wrapper.text()).toContain('Factory - Model - 321 m/s')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(mocks.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ ammunition: rows[1] }),
      expect.any(Object),
    )
    wrapper.unmount()
  })
})
