<template>
  <div v-if="isPending" role="status">{{ t('practice.chartLoading') }}</div>
  <div v-else-if="isError" role="alert">
    {{ t('practice.chartError') }}
    <q-btn flat color="primary" :label="t('practice.chartRetry')" @click="refetch()" />
  </div>
  <div v-else-if="!shots?.length">{{ t('practice.chartEmpty') }}</div>
  <div v-else>
    <div class="chart-container">
      <canvas ref="canvas" role="img" :aria-label="t('practice.speedChartDescription')" />
    </div>
    <div class="row q-gutter-md q-my-sm" aria-label="SD">
      <span>{{ t('practice.chartAverage', { value: averageSpeed }) }}</span>
      <span
        ><i class="swatch sd1" aria-hidden="true" />{{
          t('practice.chartSd1', { min: bands.sd1Low, max: bands.sd1High })
        }}</span
      >
      <span
        ><i class="swatch sd2" aria-hidden="true" />{{
          t('practice.chartSd2', { min: bands.sd2Low, max: bands.sd2High })
        }}</span
      >
      <span
        ><i class="swatch outside" aria-hidden="true" />{{ t('practice.chartOutsideSd2') }}</span
      >
    </div>
    <q-expansion-item :label="t('practice.chartData')">
      <div class="chart-table">
        <table>
          <caption class="visually-hidden">
            {{
              t('practice.chartData')
            }}
          </caption>
          <thead>
            <tr>
              <th scope="col">{{ t('practice.chartShot') }}</th>
              <th scope="col">{{ t('practice.chartSpeed') }}</th>
              <th scope="col">{{ t('practice.chartZone') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="shot in shots" :key="shot.number">
              <td>{{ shot.number }}</td>
              <td>{{ shot.speed }} m/s</td>
              <td>{{ outside(shot.speed) ? t('practice.chartOutsideSd2') : '' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </q-expansion-item>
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
} from 'chart.js'
import type { Plugin } from 'chart.js'
import { computed, onBeforeUnmount, ref, toRef, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useShootingShotsQuery } from '@/composables/useShootingPractice'
import { isOutsideSd2, speedAxisBounds, speedBands } from '@/utils/shotSpeedChart'

Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement, Tooltip)

const props = defineProps<{ practiceId: number; averageSpeed: number; standardDeviation: number }>()
const { t } = useI18n()
const $q = useQuasar()
const {
  data: shots,
  isPending,
  isError,
  refetch,
} = useShootingShotsQuery(toRef(props, 'practiceId'))
const canvas = ref<HTMLCanvasElement>()
const bands = computed(() => speedBands(props.averageSpeed, props.standardDeviation))
const outside = (speed: number) => isOutsideSd2(speed, props.averageSpeed, props.standardDeviation)
let chart: Chart | undefined

watch(
  [
    canvas,
    shots,
    () => props.averageSpeed,
    () => props.standardDeviation,
    () => $q.dark.isActive,
    () => t('practice.chartShot'),
  ],
  ([element, data]) => {
    chart?.destroy()
    chart = undefined
    if (!element || !data?.length) return

    const { sd1Low, sd1High, sd2Low, sd2High } = bands.value
    const background: Plugin<'line'> = {
      id: 'speedBands',
      beforeDatasetsDraw({ ctx, chartArea, scales }) {
        if (!chartArea || !scales.y) return
        const y = scales.y
        const fill = (low: number, high: number, color: string) => {
          const top = y.getPixelForValue(high)
          const bottom = y.getPixelForValue(low)
          ctx.fillStyle = color
          ctx.fillRect(chartArea.left, top, chartArea.right - chartArea.left, bottom - top)
        }
        ctx.save()
        ctx.beginPath()
        ctx.rect(
          chartArea.left,
          chartArea.top,
          chartArea.right - chartArea.left,
          chartArea.bottom - chartArea.top,
        )
        ctx.clip()
        fill(sd2Low, sd1Low, 'rgba(255, 213, 79, 0.25)')
        fill(sd1High, sd2High, 'rgba(255, 213, 79, 0.25)')
        fill(sd1Low, sd1High, 'rgba(129, 199, 132, 0.28)')
        ctx.restore()
      },
    }
    const textColor = $q.dark.isActive ? '#eee' : '#333'
    const lineColor = $q.dark.isActive ? '#90caf9' : '#1565c0'
    const pointColors = data.map((shot) =>
      outside(shot.speed) ? ($q.dark.isActive ? '#ff6b6b' : '#d32f2f') : lineColor,
    )
    const gridColor = $q.dark.isActive ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.1)'
    const bounds = speedAxisBounds(
      data.map((shot) => shot.speed),
      props.averageSpeed,
      props.standardDeviation,
    )
    chart = new Chart(element, {
      type: 'line',
      plugins: [background],
      data: {
        labels: data.map((shot) => String(shot.number)),
        datasets: [
          {
            label: t('practice.chartSpeed'),
            data: data.map((shot) => shot.speed),
            borderColor: lineColor,
            backgroundColor: pointColors,
            pointBorderColor: pointColors,
            pointRadius: 4,
            pointHoverRadius: 6,
            borderWidth: 2,
            tension: 0,
          },
          {
            label: t('practice.averageSpeed'),
            data: data.map(() => props.averageSpeed),
            borderColor: textColor,
            borderDash: [6, 4],
            borderWidth: 1,
            pointRadius: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
          x: {
            title: { display: true, text: t('practice.chartShot'), color: textColor },
            ticks: { color: textColor },
            grid: { color: gridColor },
          },
          y: {
            ...bounds,
            title: { display: true, text: t('practice.chartSpeed'), color: textColor },
            ticks: { color: textColor },
            grid: { color: gridColor },
          },
        },
        plugins: {
          tooltip: {
            filter: (item) => item.datasetIndex === 0,
            callbacks: {
              title: (items) => `${t('practice.chartShot')} ${items[0]?.label ?? ''}`,
              label: (item) => `${item.parsed.y} m/s`,
            },
          },
        },
      },
    })
  },
  { immediate: true, flush: 'post' },
)
onBeforeUnmount(() => chart?.destroy())
</script>

<style scoped>
.chart-container {
  height: min(45vh, 400px);
  min-height: 200px;
}
.chart-table {
  max-height: 240px;
  overflow: auto;
}
.swatch {
  display: inline-block;
  width: 1em;
  height: 1em;
  margin-right: 0.4em;
  border: 1px solid currentColor;
  vertical-align: middle;
}
.sd1 {
  background: rgba(129, 199, 132, 0.7);
}
.sd2 {
  background: rgba(255, 213, 79, 0.7);
}
.outside {
  border-radius: 50%;
  background: #e85a5a;
}
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
table {
  width: 100%;
  text-align: left;
}
th,
td {
  padding: 4px 8px;
}
</style>
