<template>
  <q-table
    :title="t('stock.history')"
    :rows="data ?? []"
    :columns="columns"
    :loading="isLoading"
    row-key="id"
    flat
    :no-data-label="t('stock.historyEmpty')"
  />
  <div v-if="isError" role="alert" class="text-negative">{{ t('stock.historyError') }}</div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { QTableColumn } from 'quasar'
import { useStockPractices } from '@/composables/useStock.ts'
import { DateFormatter } from '@/utils/formatter.utils.ts'

const props = defineProps<{ stockId: number }>()
const { t } = useI18n()
const { data, isLoading, isError } = useStockPractices(props.stockId)
const columns: QTableColumn[] = [
  {
    name: 'shootingAt',
    label: t('practice.shootingAt'),
    field: 'shootingAt',
    format: (value) => DateFormatter(value, 'medium'),
    align: 'left',
  },
  {
    name: 'numberOfShots',
    label: t('practice.numberOfShots'),
    field: 'numberOfShots',
    align: 'left',
  },
  { name: 'range', label: t('practice.range'), field: 'range', align: 'left' },
  { name: 'setup', label: t('stock.historySetup'), field: 'setup', align: 'left' },
]
</script>
