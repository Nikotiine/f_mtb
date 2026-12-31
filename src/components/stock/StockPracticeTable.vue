<template>
  <q-table
    :rows="data ?? []"
    :columns="columns"
    :loading="isLoading"
    row-key="id"
    flat
    :no-data-label="t('stock.historyEmpty')"
    hide-pagination
    @fullscreen="onFullscreen"
    :pagination="{ rowsPerPage: 0 }"
  >
    <template #top="props">
      <div class="row full-width justify-between items-center">
        <div class="q-table__title">{{ t('stock.history') }}</div>
        <q-btn
          flat
          round
          dense
          :icon="props.inFullscreen ? 'fullscreen_exit' : 'fullscreen'"
          @click="props.toggleFullscreen"
        />
      </div>
    </template>
    <template #body-cell-actions="slot">
      <q-td :props="slot">
        <q-btn
          v-if="slot.row.userSetupId"
          flat
          round
          dense
          color="primary"
          icon="visibility"
          :to="{
            name: 'setup-detail',
            params: { id: slot.row.userSetupId },
            query: { practice: slot.row.id, stock: stockId },
          }"
          :aria-label="
            t('stock.viewSessionLabel', {
              range: slot.row.range,
              date: DateFormatter(slot.row.shootingAt, 'medium'),
            })
          "
        >
          <q-tooltip>{{ t('stock.viewSession') }}</q-tooltip>
        </q-btn>
      </q-td>
    </template>
  </q-table>
  <div v-if="isError" role="alert" class="text-negative">{{ t('stock.historyError') }}</div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { QTableColumn } from 'quasar'
import { useStockPractices } from '@/composables/useStock.ts'
import { DateFormatter } from '@/utils/formatter.utils.ts'
import type { StockByPracticeFilter } from '@/api/Api.ts'
import { computed, ref } from 'vue'

const props = defineProps<{ stockId: number }>()
const { t } = useI18n()
const isFullscreen = ref(false)

const filters = computed<StockByPracticeFilter>(() => ({
  practiceId: props.stockId,
  limit: isFullscreen.value ? 0 : 5,
  offset: 0,
}))

const onFullscreen = (fullscreen: boolean) => {
  isFullscreen.value = fullscreen
}
const { data, isLoading, isError } = useStockPractices(filters)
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
  { name: 'actions', label: t('stock.historyActions'), field: 'id', align: 'center' },
]
</script>
<style scoped lang="sass">
.example-row-equal-width
  .row > div
    padding: 10px 15px
    border: 1px solid rgba(#999,.2)
    &:focus-visible
      outline: 2px solid var(--color-focus)
      outline-offset: -2px
  .row + .row
    margin-top: 1rem
</style>
