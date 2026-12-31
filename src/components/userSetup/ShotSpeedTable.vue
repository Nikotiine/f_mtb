<template>
  <q-table
    v-model:pagination="pagination"
    :rows="shots"
    :columns="columns"
    :rows-per-page-options="[10, 25, 50]"
    :aria-label="t('practice.chartData')"
    row-key="number"
    flat
  >
    <template #body-cell-zone="slot">
      <q-td
        :props="slot"
        class="text-weight-bold"
        :style="{ color: pointColors[zone(slot.row.speed)] }"
      >
        {{ zoneLabel(slot.row.speed) }}
      </q-td>
    </template>
    <template #body-cell-coldBore="slot">
      <q-td :props="slot">
        <span v-if="slot.row.coldBore?.trim()" role="img" :aria-label="t('practice.chartColdBore')">
          <q-icon name="ac_unit" size="sm" />
          <q-tooltip>{{ t('practice.chartColdBore') }}</q-tooltip>
        </span>
      </q-td>
    </template>
    <template #body-cell-cleanBore="slot">
      <q-td :props="slot">
        <span
          v-if="slot.row.cleanBore?.trim()"
          role="img"
          :aria-label="t('practice.chartCleanBore')"
        >
          <q-icon name="cleaning_services" size="sm" />
          <q-tooltip>{{ t('practice.chartCleanBore') }}</q-tooltip>
        </span>
      </q-td>
    </template>
  </q-table>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { QTableColumn } from 'quasar'
import type { ShootingShotDto } from '@/api/Api'
import { speedBand } from '@/utils/shotSpeedChart'

type Shot = Pick<ShootingShotDto, 'number' | 'speed'> &
  Partial<Pick<ShootingShotDto, 'coldBore' | 'cleanBore'>>
type Zone = ReturnType<typeof speedBand>

const props = defineProps<{
  shots: Shot[]
  averageSpeed: number
  standardDeviation: number
  pointColors: Record<Zone, string>
}>()
const { t } = useI18n()
const pagination = ref({ page: 1, rowsPerPage: 10 })
const zone = (speed: number) => speedBand(speed, props.averageSpeed, props.standardDeviation)
const zoneLabel = (speed: number) => {
  const band = zone(speed)
  return band === 'outside' ? t('practice.chartOutsideSd2') : band.toUpperCase()
}
const columns = computed<QTableColumn<Shot>[]>(() => [
  { name: 'number', label: t('practice.chartShot'), field: 'number', align: 'left' },
  {
    name: 'speed',
    label: t('practice.chartSpeed'),
    field: 'speed',
    format: (value) => `${value} m/s`,
    align: 'left',
  },
  { name: 'zone', label: t('practice.chartZone'), field: 'speed', align: 'left' },
  {
    name: 'coldBore',
    label: t('practice.chartColdBore'),
    field: (row) => row.coldBore ?? '',
    align: 'center',
  },
  {
    name: 'cleanBore',
    label: t('practice.chartCleanBore'),
    field: (row) => row.cleanBore ?? '',
    align: 'center',
  },
])
</script>
