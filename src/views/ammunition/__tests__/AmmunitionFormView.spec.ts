import { flushPromises, mount } from '@vue/test-utils'
import { QSelect, Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import AmmunitionFormView from '../AmmunitionFormView.vue'

const mocks = vi.hoisted(() => ({ create: vi.fn(), notify: vi.fn() }))
vi.mock('@/composables/useCaliber.ts', () => ({
  useCalibersQuery: () => ({
    data: ref([{ id: 2, name: 'Caliber', reference: 'C' }]),
    isLoading: ref(false),
    isError: ref(false),
  }),
}))
vi.mock('@/composables/useFactory.ts', () => ({
  useFactory: () => ({
    data: ref([{ id: 1, name: 'Factory' }]),
    isLoading: ref(false),
    isError: ref(false),
  }),
}))
vi.mock('@/composables/useAmmunition.ts', () => ({
  useCreateAmmunitionMutation: () => ({ mutateAsync: mocks.create, isPending: ref(false) }),
}))
vi.mock('quasar', async (importOriginal) => ({
  ...(await importOriginal<typeof import('quasar')>()),
  useQuasar: () => ({ notify: mocks.notify }),
}))
const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr } })
function render() {
  return mount(AmmunitionFormView, { global: { plugins: [Quasar, i18n] } })
}
async function fill(wrapper: ReturnType<typeof render>, coefficient = '0.123') {
  const inputs = wrapper.findAll('input')
  await inputs[0]!.setValue(' Model ')
  await inputs[1]!.setValue('320.5')
  await inputs[2]!.setValue('40')
  await inputs[3]!.setValue(coefficient)
  await wrapper.findAllComponents(QSelect)[0]!.vm.$emit('update:modelValue', {
    id: 2,
    name: 'Caliber',
    reference: 'C',
  })
  await wrapper
    .findAllComponents(QSelect)[1]!
    .vm.$emit('update:modelValue', { id: 1, name: 'Factory' })
}
describe('ammunition creation', () => {
  beforeEach(() => {
    mocks.create.mockReset()
    mocks.notify.mockReset()
  })

  it('sends the coefficient and reference IDs', async () => {
    mocks.create.mockResolvedValue({})
    const wrapper = render()
    await fill(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(mocks.create).toHaveBeenCalledWith({
      name: 'Model',
      description: '',
      initialSpeed: 320.5,
      weight: 40,
      ballisticCoefficient: 0.123,
      factory: { id: 1 },
      caliber: { id: 2 },
    })
    expect(wrapper.emitted('onSubmitSuccess')).toBeTruthy()
    wrapper.unmount()
  })

  it('rejects excessive precision and reports a duplicate', async () => {
    const wrapper = render()
    await fill(wrapper, '0.1234')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(mocks.create).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain(fr.ammunition.invalidCoefficient)
    await wrapper.findAll('input')[3]!.setValue('0.123')
    mocks.create.mockRejectedValue({
      isAxiosError: true,
      response: { data: { message: 'error.ammunition.exist' } },
    })
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(mocks.notify).toHaveBeenCalledWith({
      type: 'negative',
      message: fr.ammunition.duplicate,
    })
    expect(wrapper.emitted('onSubmitSuccess')).toBeUndefined()
    wrapper.unmount()
  })
})
