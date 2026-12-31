<template>
  <div class="stock-chart-scroll">
    <div class="stock-chart" :style="{ minWidth: `${stock.length * 60}px` }">
      <canvas ref="canvas" role="img" :aria-label="t('dashboard.stock')" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip } from 'chart.js'
import type { DashboardStockDto } from '@/api/Api'
import { stockTotalTextColor } from '@/utils/stock.utils'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { onBeforeUnmount, ref, watch } from 'vue'

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip)
const props = defineProps<{ stock: DashboardStockDto[] }>()
const { t, locale } = useI18n()
const $q = useQuasar()
const canvas = ref<HTMLCanvasElement>()
let chart: Chart | undefined

watch(
  [canvas, () => props.stock, () => $q.dark.isActive, locale],
  ([element]) => {
    chart?.destroy()
    chart = undefined
    if (!element || !props.stock.length) return
    const probe = document.createElement('span')
    element.parentElement?.appendChild(probe)
    const barColors = props.stock.map(({ quantity }) => {
      probe.className = stockTotalTextColor(quantity)
      return getComputedStyle(probe).color
    })
    probe.remove()
    const textColor = $q.dark.isActive ? '#eee' : '#333'
    chart = new Chart(element, {
      type: 'bar',
      data: {
        labels: props.stock.map((item) => item.name || t('dashboard.unknownCaliber')),
        datasets: [
          {
            label: t('dashboard.stock'),
            data: props.stock.map((item) => item.quantity),
            backgroundColor: barColors,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { ticks: { color: textColor }, grid: { color: $q.dark.isActive ? '#555' : '#ddd' } },
          y: {
            beginAtZero: true,
            ticks: { color: textColor, precision: 0 },
            grid: { color: $q.dark.isActive ? '#555' : '#ddd' },
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => {
                const item = props.stock[context.dataIndex]
                return item
                  ? [
                      `${t('dashboard.stockTotal')} : ${item.quantity}`,
                      ...item.details.map((detail) => `${detail.name} : ${detail.quantity}`),
                    ]
                  : []
              },
            },
          },
        },
      },
    })
  },
  { immediate: true },
)
onBeforeUnmount(() => chart?.destroy())
</script>

<style scoped>
.stock-chart-scroll {
  overflow-x: auto;
}
.stock-chart {
  height: 280px;
}
</style>
