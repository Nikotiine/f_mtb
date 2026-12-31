import { flushPromises, mount } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import DashboardStockChart from '../DashboardStockChart.vue'

const mocks = vi.hoisted(() => ({
  charts: [] as Array<{
    type: string
    data: { labels: string[]; datasets: Array<{ data: number[]; backgroundColor: string[] }> }
    options: {
      plugins: { tooltip: { callbacks: { label: (context: { dataIndex: number }) => string[] } } }
    }
  }>,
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
    BarController: {},
    BarElement: {},
    CategoryScale: {},
    LinearScale: {},
    Tooltip: {},
  }
})

describe('DashboardStockChart', () => {
  it('trace une barre par calibre avec la couleur du seuil et actualise les donnees', async () => {
    mocks.charts.length = 0
    const styles = document.createElement('style')
    styles.textContent =
      '.text-red-9 { color: rgb(180, 0, 0); } .text-primary { color: rgb(0, 0, 200); }'
    document.head.appendChild(styles)
    const wrapper = mount(DashboardStockChart, {
      attachTo: document.body,
      props: {
        stock: [
          {
            id: 1,
            name: '.22',
            quantity: 100,
            details: [{ name: 'Fab/A', quantity: 100, packagings: [] }],
          },
          {
            id: 2,
            name: '9mm',
            quantity: 1100,
            details: [{ name: 'Geco/B', quantity: 1100, packagings: [] }],
          },
        ],
      },
      global: { plugins: [Quasar, createI18n({ legacy: false, locale: 'fr', messages: { fr } })] },
    })
    await flushPromises()
    const chart = mocks.charts[mocks.charts.length - 1]!
    expect(chart.type).toBe('bar')
    expect(chart.data.labels).toEqual(['.22', '9mm'])
    expect(chart.data.datasets[0]?.data).toEqual([100, 1100])
    expect(chart.data.datasets[0]?.backgroundColor).toEqual(['rgb(180, 0, 0)', 'rgb(0, 0, 200)'])
    expect(chart.options.plugins.tooltip.callbacks.label({ dataIndex: 0 })).toEqual([
      'Total : 100',
      'Fab/A : 100',
    ])
    await wrapper.setProps({
      stock: [
        {
          id: 1,
          name: '.22',
          quantity: 1200,
          details: [{ name: 'Fab/A', quantity: 1200, packagings: [] }],
        },
      ],
    })
    expect(mocks.charts[mocks.charts.length - 1]?.data.datasets[0]?.data).toEqual([1200])
    expect(
      mocks.charts[mocks.charts.length - 1]?.options.plugins.tooltip.callbacks.label({
        dataIndex: 0,
      }),
    ).toEqual(['Total : 1200', 'Fab/A : 1200'])
    wrapper.unmount()
    expect(mocks.destroy).toHaveBeenCalled()
    styles.remove()
  })
})
