import { flushPromises, mount } from '@vue/test-utils'
import { QSelect, Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import WeaponFormView from '../WeaponFormView.vue'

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
vi.mock('@/composables/useWeapons.ts', () => ({
  useWeaponMutations: () => ({ create: { mutateAsync: mocks.create, isPending: ref(false) } }),
}))
vi.mock('quasar', async (importOriginal) => ({
  ...(await importOriginal<typeof import('quasar')>()),
  useQuasar: () => ({ notify: mocks.notify }),
}))
const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr } })

function render() {
  return mount(WeaponFormView, { global: { plugins: [Quasar, i18n] } })
}
async function fill(wrapper: ReturnType<typeof render>, length = '20.5') {
  const inputs = wrapper.findAll('input')
  await inputs[0]!.setValue(' Model ')
  await wrapper.findAllComponents(QSelect)[0]!.vm.$emit('update:modelValue', {
    id: 1,
    name: 'Factory',
  })
  await wrapper.findAllComponents(QSelect)[1]!.vm.$emit('update:modelValue', {
    id: 2,
    name: 'Caliber',
    reference: 'C',
  })
  await wrapper.find('input[type="number"]').setValue(length)
  await inputs[inputs.length - 1]!.setValue(' 1/10 ')
}

describe('weapon creation form', () => {
  beforeEach(() => {
    mocks.create.mockReset()
    mocks.notify.mockReset()
  })

  it('creates a valid model with selected reference IDs', async () => {
    mocks.create.mockResolvedValue({})
    const wrapper = render()
    await fill(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(mocks.create).toHaveBeenCalledWith({
      name: 'Model',
      barrelLength: 20.5,
      strips: '1/10',
      factory: { id: 1 },
      caliber: { id: 2 },
    })
    expect(wrapper.emitted('success')).toBeTruthy()
    wrapper.unmount()
  })

  it('rejects invalid length before sending', async () => {
    const wrapper = render()
    await fill(wrapper, '20.123')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(mocks.create).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain(fr.weapon.invalidLength)
    wrapper.unmount()
  })

  it('reports a duplicate without closing the form', async () => {
    mocks.create.mockRejectedValue({
      isAxiosError: true,
      response: { data: { message: 'error.weapon.exist' } },
    })
    const wrapper = render()
    await fill(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(mocks.notify).toHaveBeenCalledWith({ type: 'negative', message: fr.weapon.duplicate })
    expect(wrapper.emitted('success')).toBeUndefined()
    wrapper.unmount()
  })
})
