<template>
  <div class="chart-container">
    <canvas ref="canvas" role="img" :aria-label="t(`dashboard.chart.${mode}`)" />
  </div>
</template>

<script setup lang="ts">
import {
  Chart,
  CategoryScale,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
} from 'chart.js'
import type { DashboardMonthDto } from '@/api/Api'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { onBeforeUnmount, ref, watch } from 'vue'

Chart.register(
  CategoryScale,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
)
const props = defineProps<{ months: DashboardMonthDto[]; mode: 'sessions' | 'calibers' }>()
const { t, locale } = useI18n()
const $q = useQuasar()
const canvas = ref<HTMLCanvasElement>()
const colors = ['#1976d2', '#c62828', '#2e7d32', '#ad1457', '#6a1b9a', '#ef6c00', '#00695c']
const darkColors = ['#90caf9', '#ef9a9a', '#a5d6a7', '#f48fb1', '#ce93d8', '#ffcc80', '#80cbc4']
let chart: Chart | undefined

watch(
  [canvas, () => props.months, () => props.mode, () => $q.dark.isActive, locale],
  ([element]) => {
    chart?.destroy()
    chart = undefined
    if (!element || !props.months.length) return
    const palette = $q.dark.isActive ? darkColors : colors
    const calibers = props.months[0]?.calibers ?? []
    const datasets =
      props.mode === 'sessions'
        ? [
            {
              label: t('dashboard.chart.sessions'),
              data: props.months.map((month) => month.sessions),
            },
          ]
        : calibers.map((caliber) => ({
            label: caliber.name || t('dashboard.unknownCaliber'),
            data: props.months.map(
              (month) => month.calibers.find((item) => item.id === caliber.id)?.quantity ?? 0,
            ),
          }))
    const textColor = $q.dark.isActive ? '#eee' : '#333'
    chart = new Chart(element, {
      type: 'line',
      data: {
        labels: props.months.map((month) =>
          new Intl.DateTimeFormat(locale.value, {
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC',
          }).format(new Date(`${month.month}-01T12:00:00Z`)),
        ),
        datasets: datasets.map((dataset, index) => ({
          ...dataset,
          borderColor: palette[index % palette.length],
          backgroundColor: palette[index % palette.length],
          borderDash: index >= palette.length ? [5, 3] : [],
          pointRadius: 3,
          tension: 0,
        })),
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
        plugins: { legend: { labels: { color: textColor } } },
      },
    })
  },
  { immediate: true },
)
onBeforeUnmount(() => chart?.destroy())
</script>

<style scoped>
.chart-container {
  height: 100%;
  min-height: 240px;
}
</style>
