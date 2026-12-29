import { flushPromises, mount } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'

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
      { number: 1, speed: 302.99 },
      { number: 2, speed: 303 },
      { number: 3, speed: 317 },
      { number: 4, speed: 317.01 },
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
    const wrapper = mount(ShotSpeedChart, {
      props: { practiceId: 1, averageSpeed: 310, standardDeviation: 3.5 },
      global: { plugins: [Quasar, createI18n({ legacy: false, locale: 'fr', messages: { fr } })] },
    })
    await flushPromises()
    expect(wrapper.text()).toContain('306.5 à 313.5')
    expect(wrapper.text()).toContain('303 à 317')
    const config = mocks.charts[mocks.charts.length - 1] as {
      data: { datasets: Array<{ data: number[]; backgroundColor: string[] }> }
    }
    const data = config.data.datasets[0]!
    expect(data.data).toEqual([302.99, 303, 317, 317.01])
    expect(data.backgroundColor).toEqual(['#d32f2f', '#1565c0', '#1565c0', '#d32f2f'])
    expect(wrapper.findAll('tbody tr')).toHaveLength(4)
    expect(wrapper.findAll('tbody tr')[0]!.text()).toContain('Hors SD2')
    expect(wrapper.findAll('tbody tr')[1]!.text()).not.toContain('Hors SD2')
    wrapper.unmount()
    expect(mocks.destroy).toHaveBeenCalled()
  })
})
