import { flushPromises, mount } from '@vue/test-utils'
import { QInput, QSelect, Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import OpticFormView from '../OpticFormView.vue'

const mocks = vi.hoisted(() => ({
  create: vi.fn<(...args: unknown[]) => unknown>(),
  notify: vi.fn<(...args: unknown[]) => unknown>(),
}))
vi.mock('@/composables/useFactory.ts', () => ({
  useFactory: () => ({
    data: ref([{ id: 1, name: 'Vortex' }]),
    isLoading: ref(false),
    isError: ref(false),
  }),
}))
vi.mock('@/composables/useOptics.ts', () => ({
  useCreateOpticMutation: () => ({ mutateAsync: mocks.create, isPending: ref(false) }),
}))
vi.mock('quasar', async (importOriginal) => ({
  ...(await importOriginal<typeof import('quasar')>()),
  useQuasar: () => ({ notify: mocks.notify }),
}))
const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr } })
function render() {
  return mount(OpticFormView, { global: { plugins: [Quasar, i18n] } })
}
function input(wrapper: ReturnType<typeof render>, label: string) {
  return wrapper
    .findAllComponents(QInput)
    .find((field) => field.props('label') === label)!
    .find('input')
}
async function fill(wrapper: ReturnType<typeof render>) {
  await wrapper.findAllComponents(QSelect)[0]!.vm.$emit('update:modelValue', {
    id: 1,
    name: 'Vortex',
  })
  await input(wrapper, fr.optic.name).setValue(' Strike ')
}

describe('optic creation', () => {
  beforeEach(() => {
    mocks.create.mockReset()
    mocks.notify.mockReset()
  })

  it('sends the default values with factory and name', async () => {
    mocks.create.mockResolvedValue({})
    const wrapper = render()
    await fill(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(mocks.create).toHaveBeenCalledWith({
      name: 'Strike',
      factory: { id: 1 },
      minZoom: 0,
      maxZoom: 0,
      bodyDiameter: 0,
      lensDiameter: 0,
      maxElevation: 0,
      maxDrift: 0,
      opticUnit: 'MOA',
      focalPlan: 'SFP',
      clickValue: '1/4',
    })
    expect(wrapper.emitted('onSubmitSuccess')).toBeTruthy()
    wrapper.unmount()
  })

  it('offers the click values of the turret unit', async () => {
    mocks.create.mockResolvedValue({})
    const wrapper = render()
    const select = (label: string) =>
      wrapper.findAllComponents(QSelect).find((field) => field.props('label') === label)!
    const unit = select(fr.optic.opticUnit)
    const click = select(fr.optic.clickValue)
    expect(click.props('options')).toEqual(['1/8', '1/4', '1/2'])
    expect(click.props('modelValue')).toBe('1/4')

    unit.vm.$emit('update:modelValue', 'MRAD')
    await flushPromises()
    expect(click.props('options')).toEqual(['1/10'])
    await fill(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(mocks.create).toHaveBeenCalledWith(
      expect.objectContaining({ opticUnit: 'MRAD', clickValue: '1/10' }),
    )
    // le formulaire est réinitialisé après la création
    expect(click.props('modelValue')).toBe('1/4')
    wrapper.unmount()
  })

  it('groups the fields in the requested order', () => {
    const wrapper = render()
    expect(wrapper.findAll('legend').map((legend) => legend.text())).toEqual([
      fr.optic.identitySection,
      fr.optic.focalSection,
      fr.optic.zoomSection,
      fr.optic.correctionsSection,
      fr.optic.diameterSection,
    ])
    wrapper.unmount()
  })

  it('asks before closing only when something was typed', async () => {
    const wrapper = render()
    const close = () => wrapper.find(`button[aria-label="${fr.close}"]`).trigger('click')
    await close()
    await flushPromises()
    expect(wrapper.emitted('close')).toHaveLength(1)
    await fill(wrapper)
    await close()
    await flushPromises()
    expect(wrapper.emitted('close')).toHaveLength(1)
    expect(document.body.textContent).toContain(fr.optic.discardQuestion)
    wrapper.unmount()
  })

  it('requires factory and name, rejects an inverted zoom and reports a duplicate', async () => {
    const wrapper = render()
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(mocks.create).not.toHaveBeenCalled()
    await fill(wrapper)
    await input(wrapper, fr.optic.minZoom).setValue('4')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(mocks.create).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain(fr.optic.invalidZoomRange)
    await input(wrapper, fr.optic.maxZoom).setValue('12')
    mocks.create.mockRejectedValue({
      isAxiosError: true,
      response: { data: { message: 'error.optic.exist' } },
    })
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(mocks.create).toHaveBeenCalledWith(expect.objectContaining({ minZoom: 4, maxZoom: 12 }))
    expect(mocks.notify).toHaveBeenCalledWith({ type: 'negative', message: fr.optic.duplicate })
    expect(wrapper.emitted('onSubmitSuccess')).toBeUndefined()
    wrapper.unmount()
  })
})
