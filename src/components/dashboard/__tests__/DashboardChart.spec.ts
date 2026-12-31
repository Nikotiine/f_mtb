import { flushPromises, mount } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import DashboardChart from '../DashboardChart.vue'

const mocks = vi.hoisted(() => ({
  charts: [] as Array<{ data: { datasets: Array<{ label: string; data: number[] }> } }>,
  destroy: vi.fn<() => void>(),
}))
vi.mock('chart.js', () => {
  class Chart {
    static register() {}
    destroy = mocks.destroy
    constructor(_canvas: unknown, config: (typeof mocks.charts)[number]) {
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
    Legend: {},
  }
})

describe('DashboardChart', () => {
  it('trace une serie par calibre avec les quantites mensuelles', async () => {
    mocks.charts.length = 0
    const wrapper = mount(DashboardChart, {
      props: {
        mode: 'calibers',
        months: [
          {
            month: '2026-10',
            sessions: 1,
            calibers: [
              { id: 1, name: '.22', quantity: 10 },
              { id: 2, name: '9mm', quantity: 0 },
            ],
          },
          {
            month: '2026-11',
            sessions: 1,
            calibers: [
              { id: 1, name: '.22', quantity: 0 },
              { id: 2, name: '9mm', quantity: 20 },
            ],
          },
        ],
      },
      global: { plugins: [Quasar, createI18n({ legacy: false, locale: 'fr', messages: { fr } })] },
    })
    await flushPromises()
    expect(
      mocks.charts[mocks.charts.length - 1]?.data.datasets.map((dataset) => [
        dataset.label,
        dataset.data,
      ]),
    ).toEqual([
      ['.22', [10, 0]],
      ['9mm', [0, 20]],
    ])
    await wrapper.setProps({ mode: 'sessions' })
    expect(mocks.charts[mocks.charts.length - 1]?.data.datasets[0]?.data).toEqual([1, 1])
    wrapper.unmount()
    expect(mocks.destroy).toHaveBeenCalled()
  })
})
