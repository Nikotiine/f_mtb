import { flushPromises, mount } from '@vue/test-utils'
import { QDrawer, QInput, QLayout, QSelect, Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { reactive, ref } from 'vue'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import appRouter from '@/router'
import UserSetupDetailView from '@/views/user-setup/UserSetupDetailView.vue'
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
const otherAmmo = { ...ammo, id: 2, name: 'Other' }
const stocks = ref([
  { id: 7, ammunition: ammo, boxQuantity: 6, boxPackaging: 50, quantityOutOfBox: 10 },
  { id: 8, ammunition: otherAmmo, boxQuantity: 2, boxPackaging: 20, quantityOutOfBox: 5 },
])
const stockLoading = ref(false)
const stockError = ref(false)
const pending = ref(false)
const screen = reactive({ width: 1440 })

vi.mock('@/composables/useAmmunition.ts', () => ({
  useAmmunitionsQuery: () => ({ data: ref([ammo, otherAmmo]), isLoading: ref(false) }),
}))
vi.mock('@/composables/useStock.ts', () => ({
  useStocks: () => ({ data: stocks, isLoading: stockLoading, isError: stockError }),
}))
vi.mock('@/composables/useUserSetup.ts', () => ({
  useUpdateSetupZeroingDistanceMutation: () => ({ mutateAsync: vi.fn(), isPending: ref(false) }),
  useUserSetupQueryById: () => ({
    data: ref({
      weapon: { id: 1, factory: { name: 'Factory' }, caliber: { id: 1, name: 'C' } },
      optic: { factory: { name: 'Factory' } },
      shootingHPractice: [],
      zeroingDistance: 100,
      userSubId: 'owner',
    }),
    isLoading: ref(false),
    isSuccess: ref(true),
  }),
}))
vi.mock('@/composables/useShootingPractice.ts', () => ({
  useCreateShootingPracticeMutation: () => ({ mutate: mocks.mutate, isPending: pending }),
  useDeleteShootingPracticeMutation: () => ({ mutate: vi.fn(), isPending: ref(false) }),
  useUpdateShootingPracticeMutation: () => ({ mutateAsync: vi.fn() }),
  useImportShootingShotsMutation: () => ({ mutateAsync: vi.fn() }),
}))
vi.mock('quasar', async (importOriginal) => ({
  ...(await importOriginal<typeof import('quasar')>()),
  useQuasar: () => ({ notify: mocks.notify, screen }),
}))

const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr } })
function render() {
  return mount(ShootingPracticeForm, {
    attachTo: document.body,
    props: { caliberId: 1, userSetupId: 1, weaponId: 1, userSubId: 'owner' },
    global: { plugins: [Quasar, i18n] },
  })
}
type FormWrapper = ReturnType<typeof render>
async function setField(wrapper: FormWrapper, label: string, value: string) {
  await wrapper
    .findAllComponents(QInput)
    .find((input) => input.props('label') === label)!
    .find('input')
    .setValue(value)
}
async function prepare(wrapper: FormWrapper, shots: number) {
  wrapper.findComponent(QSelect).vm.$emit('update:modelValue', ammo)
  await setField(wrapper, fr.practice.formLabels.numberOfShots, String(shots))
}
async function submit(wrapper: FormWrapper) {
  await wrapper.find('form').trigger('submit')
  await flushPromises()
}
function button(text: string) {
  return [...document.body.querySelectorAll('button')].find((item) =>
    item.textContent?.includes(text),
  )!
}

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  mocks.mutate.mockReset()
  mocks.notify.mockReset()
  stockLoading.value = false
  stockError.value = false
  pending.value = false
  screen.width = 1440
})
afterEach(() => {
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

describe('practice stock selection', () => {
  it('displays the current stock and estimates a partially used box', async () => {
    const wrapper = render()
    await prepare(wrapper, 30)
    await setField(wrapper, fr.practice.stockBoxesOpened, '1')
    expect(wrapper.text()).toContain(
      'Stock actuel : 6 boîte(s) de 50, 10 hors boîte (310 au total)',
    )
    expect(wrapper.text()).toContain(
      'Stock estimé après la séance : 5 boîte(s), 30 hors boîte (280 au total)',
    )
    await submit(wrapper)
    expect(mocks.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ numberOfShots: 30, stockId: 7, stockBoxes: 1, stockLoose: 0 }),
      expect.any(Object),
    )
    wrapper.unmount()
  })

  it('estimates boxes opened automatically when loose rounds are insufficient', async () => {
    const wrapper = render()
    await prepare(wrapper, 30)
    await setField(wrapper, fr.practice.stockLooseUsed, '30')
    expect(wrapper.text()).toContain('5 boîte(s), 30 hors boîte (280 au total)')
    wrapper.unmount()
  })

  it.each([
    [311, '0', '311'],
    [51, '1', '0'],
    [30, '1', '31'],
  ])('rejects invalid stock selection for %s shots', async (shots, boxes, loose) => {
    const wrapper = render()
    await prepare(wrapper, shots)
    await setField(wrapper, fr.practice.stockBoxesOpened, boxes)
    await setField(wrapper, fr.practice.stockLooseUsed, loose)
    expect(wrapper.text()).toContain(fr.practice.stockForecastUnavailable)
    await submit(wrapper)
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
    await setField(wrapper, fr.practice.stockBoxesOpened, '1')
    await setField(wrapper, fr.practice.stockLooseUsed, '10')
    await submit(wrapper)
    expect(mocks.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ numberOfShots: 30, stockBoxes: 1, stockLoose: 10 }),
      expect.any(Object),
    )
    wrapper.unmount()
  })

  it('resets the consumption and shows the new stock when ammunition changes', async () => {
    const wrapper = render()
    await prepare(wrapper, 30)
    await setField(wrapper, fr.practice.stockBoxesOpened, '1')
    await setField(wrapper, fr.practice.stockLooseUsed, '10')
    wrapper.findComponent(QSelect).vm.$emit('update:modelValue', otherAmmo)
    await flushPromises()
    expect(wrapper.text()).toContain('Stock actuel : 2 boîte(s) de 20, 5 hors boîte (45 au total)')
    expect(
      wrapper
        .findAllComponents(QInput)
        .find((input) => input.props('label') === fr.practice.stockBoxesOpened)!
        .props('modelValue'),
    ).toBe(0)
    expect(
      wrapper
        .findAllComponents(QInput)
        .find((input) => input.props('label') === fr.practice.stockLooseUsed)!
        .props('modelValue'),
    ).toBe(0)
    wrapper.unmount()
  })

  it('saves the shot count without stock fields in all-ammunition mode', async () => {
    const wrapper = render()
    await wrapper.find('.q-toggle').trigger('click')
    await prepare(wrapper, 10)
    expect(wrapper.text()).not.toContain(fr.practice.stockBoxesOpened)
    expect(wrapper.text()).not.toContain(fr.practice.stockLooseUsed)
    await submit(wrapper)
    expect(mocks.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ numberOfShots: 10 }),
      expect.any(Object),
    )
    expect(mocks.mutate.mock.calls[0]![0]).not.toHaveProperty('stockId')
    wrapper.unmount()
  })

  it('saves the session distance and signed corrections without changing the setup', async () => {
    const wrapper = render()
    await wrapper.find('.q-toggle').trigger('click')
    await prepare(wrapper, 10)
    await setField(wrapper, fr.setup.zeroingDistance, '50')
    await setField(wrapper, fr.practice.formLabels.elevationCorrection, '-3')
    await setField(wrapper, fr.practice.formLabels.driftCorrection, '-2')
    await submit(wrapper)
    expect(mocks.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        zeroingDistance: 50,
        elevationCorrection: -3,
        driftCorrection: -2,
      }),
      expect.any(Object),
    )
    wrapper.unmount()
  })

  it('does not present stale stock as available while loading or on error', async () => {
    stockLoading.value = true
    const wrapper = render()
    await prepare(wrapper, 10)
    expect(wrapper.text()).toContain(fr.practice.stockLoading)
    expect(wrapper.text()).not.toContain('Stock actuel :')
    stockLoading.value = false
    stockError.value = true
    await flushPromises()
    expect(wrapper.text()).toContain(fr.practice.stockLoadError)
    await submit(wrapper)
    expect(mocks.mutate).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('rejects a session with no rounds', async () => {
    const wrapper = render()
    await prepare(wrapper, 0)
    await submit(wrapper)
    expect(mocks.mutate).not.toHaveBeenCalled()
    wrapper.unmount()
  })
})

describe('practice drawer close', () => {
  it('positions the drawer below the preceding content while the page scrolls', async () => {
    const wrapper = mount(UserSetupDetailView, {
      attachTo: document.body,
      props: { id: '1' },
      global: { plugins: [Quasar, i18n], stubs: { RouteBreadcrumbs: true } },
    })
    const layout = wrapper.getComponent(QLayout).element as HTMLElement
    const bounds = vi.spyOn(layout, 'getBoundingClientRect')
    bounds.mockReturnValue({ top: 82 } as DOMRect)
    window.dispatchEvent(new Event('resize'))
    await flushPromises()
    expect(layout.style.getPropertyValue('--drawer-top')).toBe('82px')
    bounds.mockReturnValue({ top: -20 } as DOMRect)
    window.dispatchEvent(new Event('scroll'))
    await flushPromises()
    expect(layout.style.getPropertyValue('--drawer-top')).toBe('0px')
    wrapper.unmount()
  })

  it('keeps the real form on cancellation and error, then closes it on success or discard', async () => {
    const wrapper = mount(UserSetupDetailView, {
      attachTo: document.body,
      props: { id: '1' },
      global: { plugins: [Quasar, i18n], stubs: { RouteBreadcrumbs: true } },
    })
    const panel = () => wrapper.getComponent(QDrawer)
    button(fr.add).click()
    await flushPromises()
    const form = wrapper.getComponent(ShootingPracticeForm)
    expect(
      form
        .findAllComponents(QInput)
        .find((input) => input.props('label') === fr.setup.zeroingDistance)!
        .props('modelValue'),
    ).toBe(100)
    await form
      .findAllComponents(QInput)
      .find((input) => input.props('label') === fr.setup.zeroingDistance)!
      .find('input')
      .setValue('50')
    form.getComponent(QSelect).vm.$emit('update:modelValue', ammo)
    await form
      .findAllComponents(QInput)
      .find((input) => input.props('label') === fr.practice.formLabels.numberOfShots)!
      .find('input')
      .setValue('30')
    await form
      .findAllComponents(QInput)
      .find((input) => input.props('label') === fr.practice.stockBoxesOpened)!
      .find('input')
      .setValue('1')
    screen.width = 320
    await flushPromises()
    expect(panel().props('width')).toBe(320)
    expect(wrapper.get('.q-page-container > div').isVisible()).toBe(false)
    expect(form.text()).toContain('5 boîte(s), 30 hors boîte')
    screen.width = 1440
    await flushPromises()
    expect(wrapper.get('.q-page-container > div').isVisible()).toBe(true)
    await form.get('button[aria-label="Fermer"]').trigger('click')
    await flushPromises()
    button(fr.cancel).click()
    await flushPromises()
    expect(panel().props('modelValue')).toBe(true)
    expect(form.text()).toContain('5 boîte(s), 30 hors boîte')

    await form.get('form').trigger('submit')
    await flushPromises()
    expect(mocks.mutate.mock.calls[0]![0]).toEqual(expect.objectContaining({ zeroingDistance: 50 }))
    mocks.mutate.mock.calls[0]![1].onError()
    await flushPromises()
    expect(panel().props('modelValue')).toBe(true)
    expect(form.text()).toContain('5 boîte(s), 30 hors boîte')

    await form.get('form').trigger('submit')
    await flushPromises()
    mocks.mutate.mock.calls[1]![1].onSuccess({})
    await flushPromises()
    expect(panel().props('modelValue')).toBe(false)
    expect(document.body.textContent).not.toContain(fr.practice.discardQuestion)

    button(fr.add).click()
    await flushPromises()
    const reopened = wrapper.getComponent(ShootingPracticeForm)
    expect(
      reopened
        .findAllComponents(QInput)
        .find((input) => input.props('label') === fr.setup.zeroingDistance)!
        .props('modelValue'),
    ).toBe(100)
    await reopened
      .findAllComponents(QInput)
      .find((input) => input.props('label') === fr.practice.formLabels.numberOfShots)!
      .find('input')
      .setValue('10')
    await reopened.get('button[aria-label="Fermer"]').trigger('click')
    await flushPromises()
    button(fr.practice.discard).click()
    await flushPromises()
    expect(panel().props('modelValue')).toBe(false)
    wrapper.unmount()
  })

  it('closes immediately when unchanged', async () => {
    const wrapper = render()
    await wrapper.get('button[aria-label="Fermer"]').trigger('click')
    await flushPromises()
    expect(wrapper.emitted('close')).toHaveLength(1)
    wrapper.unmount()
  })

  it('protects edited forms from navigation and reload, and allows confirmed navigation', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: '/setup/:id',
          name: 'setup-detail',
          component: UserSetupDetailView,
          props: true,
          meta: appRouter.options.routes.find((route) => route.name === 'setup-detail')!.meta,
        },
        { path: '/', name: 'home', component: { template: '<div>Home</div>' } },
        { path: '/setups', name: 'setups', component: { template: '<div>Setups</div>' } },
        { path: '/other', component: { template: '<div>Other</div>' } },
      ],
    })
    await router.push('/setup/1')
    await router.isReady()
    const wrapper = mount(RouterView, {
      attachTo: document.body,
      global: { plugins: [Quasar, i18n, router] },
    })
    button(fr.add).click()
    await flushPromises()
    const form = wrapper.getComponent(ShootingPracticeForm)
    const cleanUnload = new Event('beforeunload', { cancelable: true })
    window.dispatchEvent(cleanUnload)
    expect(cleanUnload.defaultPrevented).toBe(false)
    await form
      .findAllComponents(QInput)
      .find((input) => input.props('label') === fr.practice.formLabels.numberOfShots)!
      .find('input')
      .setValue('10')
    const dirtyUnload = new Event('beforeunload', { cancelable: true })
    window.dispatchEvent(dirtyUnload)
    expect(dirtyUnload.defaultPrevented).toBe(true)

    pending.value = true
    await router.push('/other')
    expect(router.currentRoute.value.path).toBe('/setup/1')
    expect(document.body.textContent).not.toContain(fr.practice.discardQuestion)
    pending.value = false

    await wrapper.get('nav[aria-label="Fil d’Ariane"] a[href="/setups"]').trigger('click')
    await flushPromises()
    expect(document.body.textContent).toContain(fr.practice.discardQuestion)
    button(fr.cancel).click()
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/setup/1')
    expect(form.text()).toContain(fr.practice.formLabels.numberOfShots)

    const updated = router.push('/setup/2')
    await flushPromises()
    button(fr.practice.discard).click()
    await updated
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/setup/2')
    expect(wrapper.getComponent(QDrawer).props('modelValue')).toBe(false)

    button(fr.add).click()
    await flushPromises()
    await wrapper
      .getComponent(ShootingPracticeForm)
      .findAllComponents(QInput)
      .find((input) => input.props('label') === fr.practice.formLabels.numberOfShots)!
      .find('input')
      .setValue('10')
    await wrapper.get('nav[aria-label="Fil d’Ariane"] a[href="/setups"]').trigger('click')
    await flushPromises()
    button(fr.practice.discard).click()
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/setups')
    const afterLeave = new Event('beforeunload', { cancelable: true })
    window.dispatchEvent(afterLeave)
    expect(afterLeave.defaultPrevented).toBe(false)
    wrapper.unmount()
  })

  it('asks before discarding changes and keeps them when cancelled', async () => {
    const wrapper = render()
    await prepare(wrapper, 30)
    await wrapper.get('button[aria-label="Fermer"]').trigger('click')
    await flushPromises()
    expect(document.body.textContent).toContain(fr.practice.discardQuestion)
    button(fr.cancel).click()
    await flushPromises()
    expect(wrapper.emitted('close')).toBeUndefined()
    expect(
      wrapper
        .findAllComponents(QInput)
        .find((input) => input.props('label') === fr.practice.formLabels.numberOfShots)!
        .props('modelValue'),
    ).toBe(30)
    await wrapper.get('button[aria-label="Fermer"]').trigger('click')
    await flushPromises()
    button(fr.practice.discard).click()
    await flushPromises()
    expect(wrapper.emitted('close')).toHaveLength(1)
    wrapper.unmount()
  })

  it('blocks closing and duplicate submissions until the mutation settles', async () => {
    const wrapper = render()
    await prepare(wrapper, 30)
    await setField(wrapper, fr.practice.stockBoxesOpened, '1')
    await submit(wrapper)
    await submit(wrapper)
    expect(mocks.mutate).toHaveBeenCalledTimes(1)
    expect(wrapper.get('form').attributes('inert')).toBeDefined()
    expect(wrapper.get('button[aria-label="Fermer"]').attributes('disabled')).toBeDefined()
    mocks.mutate.mock.calls[0]![1].onError()
    await flushPromises()
    expect(wrapper.get('form').attributes('inert')).toBeUndefined()
    expect(mocks.notify).toHaveBeenCalledWith({
      type: 'negative',
      message: fr.practice.createError,
    })
    expect(wrapper.text()).toContain('5 boîte(s), 30 hors boîte')
    await wrapper.get('button[aria-label="Fermer"]').trigger('click')
    await flushPromises()
    expect(document.body.textContent).toContain(fr.practice.discardQuestion)
    wrapper.unmount()
  })

  it('emits success without asking for discard confirmation', async () => {
    const wrapper = render()
    await prepare(wrapper, 30)
    await setField(wrapper, fr.practice.stockBoxesOpened, '1')
    await submit(wrapper)
    mocks.mutate.mock.calls[0]![1].onSuccess()
    await flushPromises()
    expect(wrapper.emitted('onSubmitSuccess')).toEqual([[true]])
    expect(document.body.textContent).not.toContain(fr.practice.discardQuestion)
    wrapper.unmount()
  })
})
