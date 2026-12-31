import { mount, flushPromises } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ShootingPracticeHistory from '../ShootingPraticeHisotryTableComponent.vue'

const mocks = vi.hoisted(() => ({
  mutate:
    vi.fn<(variables: unknown, options: { onSuccess: () => void; onError: () => void }) => void>(),
  update: vi.fn<(practice: unknown) => Promise<unknown>>(),
  notify: vi.fn<(options: unknown) => void>(),
  importShots: vi.fn<(payload: unknown) => Promise<unknown>>(),
  dialog: vi.fn<(options: unknown) => { onOk: (callback: () => Promise<void>) => void }>(() => ({
    onOk: vi.fn<(callback: () => Promise<void>) => void>(),
  })),
}))
vi.mock('@/composables/useShootingPractice.ts', () => ({
  useDeleteShootingPracticeMutation: () => ({ mutate: mocks.mutate, isPending: ref(false) }),
  useUpdateShootingPracticeMutation: () => ({ mutateAsync: mocks.update }),
  useImportShootingShotsMutation: () => ({ mutateAsync: mocks.importShots }),
}))
vi.mock('quasar', async (importOriginal) => ({
  ...(await importOriginal<typeof import('quasar')>()),
  useQuasar: () => ({ notify: mocks.notify, dialog: mocks.dialog }),
}))

const i18n = createI18n({
  legacy: false,
  locale: 'fr',
  messages: {
    fr: {
      add: 'Ajouter',
      remove: 'Supprimer',
      cancel: 'Annuler',
      confirm: 'Confirmer',
      validate: 'Valider',
      practice: {
        selectRow: 'Sélectionner {range} du {date}',
        showDetails: 'Afficher les détails',
        hideDetails: 'Masquer les détails',
        removeDialog: 'Confirmer suppression',
        removeError: 'Erreur suppression',
        removeSuccess: 'Séance supprimée',
        removeStockQuestion: 'Restituer le stock ?',
        removeWithRestore: 'Supprimer et restituer',
        removeWithoutRestore: 'Supprimer sans restituer',
        updateError: 'Erreur : {field}',
        temperature: 'Température',
        pressure: 'Pression',
        humidity: 'Humidité',
        shootingAt: 'Date',
        windSpeed: 'Vent',
        windDirection: 'Direction',
        notes: 'Notes',
        spread: 'Dispersion',
        standardDeviation: 'Écart',
        minAmmoSpeed: 'Mini',
        maxAmmoSpeed: 'Maxi',
        elevationCorrection: 'Élévation',
        driftCorrection: 'Dérive',
      },
    },
  },
  missingWarn: false,
})

const practices = [
  {
    id: 1,
    range: 'A',
    numberOfShots: 10,
    distance: 100,
    zeroingDistance: 50,
    ammunition: 'X',
    temperature: 20,
    pressure: 1013.25,
    humidity: 60,
    windSpeed: 3,
    windDirection: 'Nord',
    notes: 'note',
    shootingAt: '2025-01-01T10:00:00.000Z',
    spread: 5,
    standardDeviation: 7,
    minAmmoSpeed: 500,
    maxAmmoSpeed: 600,
    elevationCorrection: 2,
    driftCorrection: 3,
  },
  {
    id: 2,
    range: 'B',
    numberOfShots: 20,
    distance: 200,
    zeroingDistance: 100,
    ammunition: 'Y',
    temperature: 21,
    pressure: 1012.5,
    humidity: 50,
    windSpeed: 2,
    windDirection: 'Sud',
    notes: 'autre',
    shootingAt: '2025-01-02T10:00:00.000Z',
    spread: 4,
    standardDeviation: 6,
    minAmmoSpeed: 400,
    maxAmmoSpeed: 550,
    elevationCorrection: 1,
    driftCorrection: 2,
  },
]

function render() {
  return mount(ShootingPracticeHistory, {
    attachTo: document.body,
    props: {
      shootingPractices: practices as never,
      isLoading: false,
      setupId: 42,
    },
    global: {
      plugins: [Quasar, i18n],
      stubs: { ShootinPracticeExpandComposant: true },
    },
  })
}

function button(text: string) {
  return [...document.body.querySelectorAll('button')].find((item) =>
    item.textContent?.includes(text),
  )
}

beforeEach(() => {
  mocks.mutate.mockReset()
  mocks.update.mockReset().mockResolvedValue({})
  mocks.notify.mockReset()
})

afterEach(() => {
  document.body.innerHTML = ''
})

describe('shooting practice deletion', () => {
  it('links the selected session chart to a setup-scoped route', async () => {
    const wrapper = render()
    await wrapper.find('button[aria-expanded]').trigger('click')
    expect(
      wrapper.findComponent({ name: 'ShootinPracticeExpandComposant' }).props('chartTo'),
    ).toEqual({
      name: 'shooting-practice-speed-chart',
      params: { id: 42, practiceId: 1 },
    })
    wrapper.unmount()
  })

  it('opens the requested session on its page and keeps the stock in the chart link', async () => {
    const many = Array.from({ length: 15 }, (_, i) => ({ ...practices[0]!, id: i + 1 }))
    const wrapper = render()
    await wrapper.setProps({ openPracticeId: 13, stockId: 7, shootingPractices: many as never })
    await flushPromises()

    const toggle = wrapper.get('button[data-practice-id="13"]')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(toggle.element)
    expect(
      wrapper.findComponent({ name: 'ShootinPracticeExpandComposant' }).props('chartTo'),
    ).toMatchObject({ params: { practiceId: 13 }, query: { stock: 7 } })

    // un rafraîchissement ne redéplie pas une séance refermée
    await toggle.trigger('click')
    await wrapper.setProps({ shootingPractices: [...many] as never })
    await flushPromises()
    expect(toggle.attributes('aria-expanded')).toBe('false')
    wrapper.unmount()
  })

  it('ignores an unknown requested session', async () => {
    const wrapper = render()
    await wrapper.setProps({ openPracticeId: 99 })
    await flushPromises()
    expect(wrapper.find('button[aria-expanded="true"]').exists()).toBe(false)
    wrapper.unmount()
  })

  it('sorts every column, numbers by value', async () => {
    const line = (id: number, range: string, shots: number, distance: number, ammo: string) => ({
      ...practices[0]!,
      id,
      range,
      numberOfShots: shots,
      distance,
      ammunition: ammo,
    })
    const wrapper = render()
    await wrapper.setProps({
      shootingPractices: [
        line(1, 'Zola', 9, 200, 'b'),
        line(2, 'Étang', 100, 50, 'c'),
        line(3, 'Bois', 20, 1000, 'a'),
      ] as never,
    })
    const order = () =>
      wrapper.findAll('button[data-practice-id]').map((b) => b.attributes('data-practice-id'))
    for (const [index, expected] of [
      ['1', '3', '2'],
      ['3', '2', '1'],
      ['2', '1', '3'],
      ['3', '1', '2'],
    ].entries()) {
      await wrapper.findAll('thead th button')[index]!.trigger('click')
      expect(order()).toEqual(expected)
    }
    wrapper.unmount()
  })

  it('filters by range and ammunition, dropping the selection', async () => {
    const wrapper = render()
    const select = (name: string) =>
      wrapper
        .findAllComponents({ name: 'QSelect' })
        .find((s) => s.props('label') === `practice.${name}`)!
    const rows = () => wrapper.findAll('button[data-practice-id]').length

    await wrapper.find('.q-checkbox').trigger('click')
    select('range').vm.$emit('update:modelValue', 'B')
    await flushPromises()
    expect(rows()).toBe(1)
    expect(button('Supprimer')).toBeUndefined()

    select('ammunition').vm.$emit('update:modelValue', 'X')
    await flushPromises()
    expect(rows()).toBe(0)

    select('range').vm.$emit('update:modelValue', null)
    await flushPromises()
    expect(rows()).toBe(1)

    // une demande d'ouverture doit retrouver la séance même filtrée
    await wrapper.setProps({ openPracticeId: 2 })
    await flushPromises()
    expect(wrapper.find('button[data-practice-id="2"]').attributes('aria-expanded')).toBe('true')
    wrapper.unmount()
  })

  it('requests opening the creation panel', async () => {
    const wrapper = render()
    button('Ajouter')!.click()
    await flushPromises()
    expect(wrapper.emitted('add')).toHaveLength(1)
    wrapper.unmount()
  })

  it('edits the session round count through the existing mutation', async () => {
    const wrapper = render()
    button('10 tirs')!.click()
    await flushPromises()
    const input = document.body.querySelector<HTMLInputElement>('.q-menu input')!
    input.value = '12'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await flushPromises()
    button('Valider')!.click()
    await flushPromises()
    expect(mocks.update).toHaveBeenCalledWith({ ...practices[0], numberOfShots: 12 })
    wrapper.unmount()
  })

  it.each([
    ['Supprimer et restituer', true],
    ['Supprimer sans restituer', false],
  ])('passes the chosen restoration option: %s', async (label, restore) => {
    const wrapper = render()
    await wrapper.setProps({ shootingPractices: [{ ...practices[0]!, stockId: 7 }] as never })
    await wrapper.find('.q-checkbox').trigger('click')
    button('Supprimer')!.click()
    await flushPromises()
    expect(document.body.textContent).toContain('Restituer le stock ?')
    button(label)!.click()
    await flushPromises()
    expect(mocks.mutate).toHaveBeenCalledWith({ id: 1, restore }, expect.any(Object))
    wrapper.unmount()
  })

  it('names each selection and expansion control', () => {
    const wrapper = render()
    expect(wrapper.findAll('[role="checkbox"]')[0]!.attributes('aria-label')).toContain(
      'Sélectionner A',
    )
    expect(wrapper.find('button[aria-expanded]').attributes('aria-label')).toBe(
      'Afficher les détails',
    )
    wrapper.unmount()
  })

  it('only shows delete for one selection, and cancellation does not delete', async () => {
    const wrapper = render()
    expect(button('Supprimer')).toBeUndefined()
    await wrapper.findAll('.q-checkbox')[0]!.trigger('click')
    expect(button('Supprimer')).toBeDefined()
    await wrapper.findAll('.q-checkbox')[1]!.trigger('click')
    button('Supprimer')!.click()
    await flushPromises()
    expect(document.body.textContent).toContain('Confirmer suppression')
    button('Annuler')!.click()
    await flushPromises()
    expect(mocks.mutate).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  describe('shooting practice editing', () => {
    it.each([
      ['temperature', '20.25', 20.25],
      ['pressure', '1000.12', 1000.12],
      ['humidity', '55', 55],
      ['windSpeed', '2.75', 2.75],
      ['windDirection', 'Est', 'Est'],
      ['notes', '', ''],
      ['spread', '8', 8],
      ['standardDeviation', '9', 9],
      ['minAmmoSpeed', '450', 450],
      ['maxAmmoSpeed', '650', 650],
      ['elevationCorrection', '10', 10],
      ['driftCorrection', '11', 11],
      ['elevationCorrection', '-3', -3],
      ['driftCorrection', '-2', -2],
      ['shootingAt', '2025-03-15T13:45', new Date('2025-03-15T13:45').toISOString()],
    ])(
      'updates %s on the selected row without mutating its props',
      async (field, input, expected) => {
        const wrapper = render()
        await wrapper.findAll('button[aria-expanded]')[1]!.trigger('click')
        const detail = wrapper.findComponent({ name: 'ShootinPracticeExpandComposant' })
        detail.vm.$emit('save', field, input)
        await flushPromises()
        expect(mocks.update).toHaveBeenCalledWith({ ...practices[1], [field]: expected })
        expect(practices[1]![field as keyof (typeof practices)[number]]).not.toEqual(expected)
        expect(mocks.notify).not.toHaveBeenCalled()
        wrapper.unmount()
      },
    )

    it.each([
      ['humidity', '2.5'],
      ['temperature', '1.234'],
      ['windSpeed', ''],
      ['pressure', '100000000'],
      ['shootingAt', 'invalid'],
      ['windSpeed', '-1'],
      ['standardDeviation', '-1'],
    ])('rejects invalid %s and names the field', async (field, value) => {
      const wrapper = render()
      await wrapper.find('button[aria-expanded]').trigger('click')
      wrapper
        .findComponent({ name: 'ShootinPracticeExpandComposant' })
        .vm.$emit('save', field, value)
      await flushPromises()
      expect(mocks.update).not.toHaveBeenCalled()
      expect(mocks.notify).toHaveBeenCalledWith({
        type: 'negative',
        message: expect.stringContaining('Erreur : '),
      })
      wrapper.unmount()
    })

    it('keeps the previous value and identifies the field when the server rejects an update', async () => {
      mocks.update.mockRejectedValueOnce(new Error('network'))
      const wrapper = render()
      await wrapper.find('button[aria-expanded]').trigger('click')
      wrapper
        .findComponent({ name: 'ShootinPracticeExpandComposant' })
        .vm.$emit('save', 'temperature', '22')
      await flushPromises()
      expect(mocks.notify).toHaveBeenCalledWith({
        type: 'negative',
        message: 'Erreur : Température',
      })
      expect(practices[0]!.temperature).toBe(20)
      wrapper.unmount()
    })

    it('blocks another update on the same row until the first request and refresh finish', async () => {
      let resolve!: (value: object) => void
      mocks.update.mockReturnValueOnce(
        new Promise((done) => {
          resolve = done
        }),
      )
      const wrapper = render()
      await wrapper.find('button[aria-expanded]').trigger('click')
      const detail = wrapper.findComponent({ name: 'ShootinPracticeExpandComposant' })
      detail.vm.$emit('save', 'temperature', '22')
      await wrapper.vm.$nextTick()
      expect(detail.attributes('disabled')).toBe('true')
      detail.vm.$emit('save', 'pressure', '1000')
      expect(mocks.update).toHaveBeenCalledTimes(1)
      resolve({})
      await flushPromises()
      expect(detail.attributes('disabled')).toBe('false')
      wrapper.unmount()
    })
  })

  it('deletes the selected row and clears selection after success', async () => {
    const wrapper = render()
    await wrapper.findAll('.q-checkbox')[0]!.trigger('click')
    await wrapper.findAll('.q-checkbox')[1]!.trigger('click')
    button('Supprimer')!.click()
    await flushPromises()
    button('Confirmer')!.click()
    await flushPromises()
    expect(mocks.mutate).toHaveBeenCalledWith(2, expect.any(Object))
    mocks.mutate.mock.calls[0]![1].onSuccess()
    await flushPromises()
    expect(button('Supprimer')).toBeUndefined()
    expect(mocks.notify).toHaveBeenCalledWith({
      type: 'positive',
      message: 'Séance supprimée',
    })
    wrapper.unmount()
  })

  it('notifies errors and keeps the selected row', async () => {
    const wrapper = render()
    await wrapper.findAll('.q-checkbox')[0]!.trigger('click')
    button('Supprimer')!.click()
    await flushPromises()
    button('Confirmer')!.click()
    await flushPromises()
    mocks.mutate.mock.calls[0]![1].onError()
    await flushPromises()
    expect(mocks.notify).toHaveBeenCalledWith({
      type: 'negative',
      message: 'Erreur suppression',
    })
    expect(button('Supprimer')).toBeDefined()
    wrapper.unmount()
  })

  it('asks before replacing recorded values with an imported file', async () => {
    let confirm!: () => Promise<void>
    mocks.dialog.mockReturnValueOnce({
      onOk: vi.fn<(callback: () => Promise<void>) => void>((callback) => {
        confirm = callback
      }),
    })
    mocks.importShots.mockResolvedValue({})
    const wrapper = render()
    await wrapper.find('button[aria-expanded]').trigger('click')
    const data = {
      averageSpeed: 330.5,
      standardDeviation: 3.4,
      spread: 17.5,
      minAmmoSpeed: 323.5,
      maxAmmoSpeed: 341,
      shots: [],
    }
    wrapper
      .findComponent({ name: 'ShootinPracticeExpandComposant' })
      .vm.$emit('import', { ...data, shootingAt: '2026-12-19T15:39' })
    expect(mocks.importShots).not.toHaveBeenCalled()
    await confirm()
    expect(mocks.importShots).toHaveBeenCalledWith({ ...data, id: 1, version: undefined })
    wrapper.unmount()
  })

  it('keeps the details expandable', async () => {
    const wrapper = render()
    const expand = wrapper.find('button[aria-expanded]')
    await expand.trigger('click')
    expect(expand.attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('shootin-practice-expand-composant-stub').exists()).toBe(true)
    wrapper.unmount()
  })
})
