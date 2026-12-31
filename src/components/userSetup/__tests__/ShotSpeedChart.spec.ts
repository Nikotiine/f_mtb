import { flushPromises, mount } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import en from '@/i18n/locale/en.json'

const mocks = vi.hoisted(() => ({ charts: [] as unknown[], destroy: vi.fn<() => void>() }))
vi.mock('chart.js', () => {
  class Chart {
    static register() {}
    destroy = mocks.destroy
    constructor(_canvas: unknown, config: unknown) {
      mocks.charts.push(config)
    }
  }
  return {
    Chart,
    CategoryScale: {},
    LinearScale: {},
    LineController: {},
    LineElement: {},
    PointElement: {},
    Tooltip: {},
  }
})
vi.mock('@/composables/useShootingPractice', () => ({
  useShootingShotsQuery: () => ({
    data: ref([
      { number: 1, speed: 306.5 },
      { number: 2, speed: 306.49 },
      { number: 3, speed: 313.5 },
      { number: 4, speed: 313.51 },
      { number: 5, speed: 303 },
      { number: 6, speed: 317 },
      { number: 7, speed: 302.99 },
      { number: 8, speed: 317.01 },
    ]),
    isPending: ref(false),
    isError: ref(false),
    refetch: vi.fn<() => void>(),
  }),
}))

import ShotSpeedChart from '../ShotSpeedChart.vue'

describe('ShotSpeedChart', () => {
  it('shows raw speeds, colors outliers, and provides an accessible table', async () => {
    mocks.charts.length = 0
    const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr, en } })
    const wrapper = mount(ShotSpeedChart, {
      props: { practiceId: 1, averageSpeed: 310, standardDeviation: 3.5 },
      global: { plugins: [Quasar, i18n] },
    })
    await flushPromises()
    expect(wrapper.text()).toContain('306.5 à 313.5')
    expect(wrapper.text()).toContain('303 à 317')
    const config = mocks.charts[mocks.charts.length - 1] as {
      data: {
        datasets: Array<{ data: number[]; backgroundColor: string[]; borderColor: string }>
      }
    }
    const data = config.data.datasets[0]!
    expect(data.data).toEqual([306.5, 306.49, 313.5, 313.51, 303, 317, 302.99, 317.01])
    expect(data.borderColor).toBe('#1565c0')
    expect(data.backgroundColor).toEqual([
      '#1565c0',
      '#7b3fc4',
      '#1565c0',
      '#7b3fc4',
      '#7b3fc4',
      '#7b3fc4',
      '#d32f2f',
      '#d32f2f',
    ])
    expect(wrapper.text()).toContain('Tirs SD1 : 2')
    expect(wrapper.text()).toContain('Tirs SD2 (hors SD1) : 4')
    expect(wrapper.text()).toContain('Tirs hors SD2 :')
    expect(wrapper.get('.outside-count').text()).toBe('2')
    expect((wrapper.get('.outside-count').element as HTMLElement).style.color).toBe(
      'rgb(211, 47, 47)',
    )
    expect(
      wrapper.findAll('[role="group"]').map((group) => group.attributes('aria-label')),
    ).toEqual(['Bandes d’écart-type', 'Nombre de tirs par bande'])
    expect(wrapper.findAll('tbody tr')).toHaveLength(8)
    const zones = wrapper.findAll('tbody tr td:nth-child(3)')
    expect(zones.map((cell) => cell.text())).toEqual([
      'SD1',
      'SD2',
      'SD1',
      'SD2',
      'SD2',
      'SD2',
      'Hors SD2',
      'Hors SD2',
    ])
    expect([0, 1, 6].map((index) => (zones[index]!.element as HTMLElement).style.color)).toEqual([
      'rgb(21, 101, 192)',
      'rgb(123, 63, 196)',
      'rgb(211, 47, 47)',
    ])
    i18n.global.locale.value = 'en'
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('SD1 shots: 2')
    expect(wrapper.text()).toContain('SD2 shots (outside SD1): 4')
    wrapper.unmount()
    expect(mocks.destroy).toHaveBeenCalled()
  })
})
