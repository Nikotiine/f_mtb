import { flushPromises, mount } from '@vue/test-utils'
import { QDialog, QInput, QSelect, Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import ShootingPracticeForm from '../ShootingPracticeForm.vue'

const mocks = vi.hoisted(() => ({ mutate: vi.fn(), notify: vi.fn() }))
const ammo = {
  id: 1,
  name: 'Ammo',
  initialSpeed: 320,
  weight: 40,
  ballisticCoefficient: 0.123,
  factory: { id: 1, name: 'Factory' },
  caliber: { id: 1, name: 'C', reference: 'C' },
}
vi.mock('@/composables/useAmmunition.ts', () => ({
  useAmmunitionsQuery: () => ({ data: ref([ammo]), isLoading: ref(false) }),
}))
vi.mock('@/composables/useStock.ts', () => ({
  useStocks: () => ({
    data: ref([
      { id: 7, ammunition: ammo, boxQuantity: 6, boxPackaging: 50, quantityOutOfBox: 10 },
    ]),
  }),
}))
vi.mock('@/composables/useShootingPractice.ts', () => ({
  useCreateShootingPracticeMutation: () => ({ mutate: mocks.mutate, isPending: ref(false) }),
}))
vi.mock('quasar', async (importOriginal) => ({
  ...(await importOriginal<typeof import('quasar')>()),
  useQuasar: () => ({ notify: mocks.notify }),
}))

const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr } })
function render() {
  return mount(ShootingPracticeForm, {
    attachTo: document.body,
    props: { caliberId: 1, userSetupId: 1, weaponId: 1, userSubId: 'owner' },
    global: { plugins: [Quasar, i18n] },
  })
}
async function prepare(wrapper: ReturnType<typeof render>, shots: number) {
  wrapper.findComponent(QSelect).vm.$emit('update:modelValue', ammo)
  await wrapper
    .findAllComponents(QInput)
    .find((input) => input.props('label') === 'Nombre de coups')!
    .find('input')
    .setValue(String(shots))
  await wrapper.find('form').trigger('submit')
  await flushPromises()
}
function button(text: string) {
  return [...document.body.querySelectorAll('button')].find((item) =>
    item.textContent?.includes(text),
  )!
}

describe('practice stock selection', () => {
  beforeEach(() => {
    mocks.mutate.mockReset()
    mocks.notify.mockReset()
  })
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('requires confirmation of the matching stock quantities', async () => {
    const wrapper = render()
    await prepare(wrapper, 10)
    expect(document.body.textContent).toContain(fr.practice.stockDialog)
    expect(mocks.mutate).not.toHaveBeenCalled()
    await wrapper
      .findAllComponents(QInput)
      .find((input) => input.props('label') === fr.practice.stockLooseUsed)!
      .find('input')
      .setValue('10')
    button(fr.confirm).click()
    await flushPromises()
    expect(mocks.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ numberOfShots: 10, stockId: 7, stockBoxes: 0, stockLoose: 10 }),
      expect.any(Object),
    )
    wrapper.unmount()
  })

  it('rejects a quantity exceeding the available stock', async () => {
    const wrapper = render()
    await prepare(wrapper, 311)
    await wrapper
      .findAllComponents(QInput)
      .find((input) => input.props('label') === fr.practice.stockLooseUsed)!
      .find('input')
      .setValue('311')
    button(fr.confirm).click()
    await flushPromises()
    expect(mocks.mutate).not.toHaveBeenCalled()
    expect(mocks.notify).toHaveBeenCalledWith({
      type: 'negative',
      message: fr.practice.stockInvalid,
    })
    wrapper.unmount()
  })

  it('accepts a partially used box for the declared shots', async () => {
    const wrapper = render()
    await prepare(wrapper, 30)
    await wrapper
      .findAllComponents(QInput)
      .find((input) => input.props('label') === fr.practice.stockBoxesOpened)!
      .find('input')
      .setValue('1')
    button(fr.confirm).click()
    await flushPromises()
    expect(mocks.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ numberOfShots: 30, stockId: 7, stockBoxes: 1, stockLoose: 0 }),
      expect.any(Object),
    )
    wrapper.unmount()
  })

  it('rejects a selection that cannot cover the declared shots', async () => {
    const wrapper = render()
    await prepare(wrapper, 51)
    await wrapper
      .findAllComponents(QInput)
      .find((input) => input.props('label') === fr.practice.stockBoxesOpened)!
      .find('input')
      .setValue('1')
    button(fr.confirm).click()
    await flushPromises()
    expect(mocks.mutate).not.toHaveBeenCalled()
    expect(mocks.notify).toHaveBeenCalledWith({
      type: 'negative',
      message: fr.practice.stockInvalid,
    })
    wrapper.unmount()
  })

  it('accepts a partly used box with previously loose rounds', async () => {
    const wrapper = render()
    await prepare(wrapper, 30)
    await wrapper
      .findAllComponents(QInput)
      .find((input) => input.props('label') === fr.practice.stockBoxesOpened)!
      .find('input')
      .setValue('1')
    await wrapper
      .findAllComponents(QInput)
      .find((input) => input.props('label') === fr.practice.stockLooseUsed)!
      .find('input')
      .setValue('10')
    button(fr.confirm).click()
    await flushPromises()
    expect(mocks.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ numberOfShots: 30, stockBoxes: 1, stockLoose: 10 }),
      expect.any(Object),
    )
    wrapper.unmount()
  })

  it('cancels the stock dialog without creating a session', async () => {
    const wrapper = render()
    await prepare(wrapper, 10)
    button(fr.cancel).click()
    await flushPromises()
    expect(mocks.mutate).not.toHaveBeenCalled()
    await vi.waitFor(() => expect(wrapper.findComponent(QDialog).props('modelValue')).toBe(false))
    wrapper.unmount()
  })

  it('rejects a session with no rounds', async () => {
    const wrapper = render()
    await prepare(wrapper, 0)
    expect(mocks.mutate).not.toHaveBeenCalled()
    expect(document.body.textContent).not.toContain(fr.practice.stockDialog)
    wrapper.unmount()
  })

  it('does not debit stock when all ammunition is selected', async () => {
    const wrapper = render()
    await wrapper.find('.q-toggle').trigger('click')
    await prepare(wrapper, 10)
    expect(mocks.mutate).toHaveBeenCalledWith(
      expect.not.objectContaining({ stockId: expect.anything() }),
      expect.any(Object),
    )
    expect(document.body.textContent).not.toContain(fr.practice.stockDialog)
    wrapper.unmount()
  })
})
