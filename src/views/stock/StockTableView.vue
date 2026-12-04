<template>
  <div class="q-pa-md">
    <div>
      <q-table
        :title="t('stock.tableTitle')"
        :rows="data ?? []"
        :columns="columns"
        row-key="name"
        :loading="isLoading"
      >
        <template #top-right>
          <q-btn :label="t('add')" @click="addRawDialog = true" color="primary" />
        </template>
      </q-table>
    </div>
  </div>
  <q-dialog v-model="addRawDialog" persistent>
    <q-card>
      <q-card-section class="row items-center q-pb-none">
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section>
        <stock-form-view @on-submit-success="(val) => (addRawDialog = false)" />
      </q-card-section>
    </q-card>
  </q-dialog>
</template>
<script setup lang="ts">
import { useStocks } from '@/composables/useStock.ts'

import type { QTableColumn } from 'quasar'
import { useI18n } from 'vue-i18n'
import { ref } from 'vue'
import StockFormView from '@/views/stock/StockFormView.vue'
import type { AmmunitionStockDto } from '@/api/Api.ts'

const { t } = useI18n()
const addRawDialog = ref(false)
const { data, isLoading, isError, isSuccess } = useStocks()
const normalizedAmmunitionField = (row: AmmunitionStockDto) => {
  return `${row.ammunition.factory.name} - ${row.ammunition.name}`
}
const columns: QTableColumn[] = [
  {
    name: 'ammunition.name',
    label: t('stock.tableAmmunition'),
    align: 'center',
    headerClasses: 'text-primary',
    field: normalizedAmmunitionField,
  },
  {
    name: 'ammunition.caliber.name',
    label: t('stock.tableCaliber'),
    align: 'center',
    headerClasses: 'text-primary',
    field: (row) => row.ammunition?.caliber?.name ?? '',
  },
  {
    name: 'boxQuantity',
    align: 'center',
    headerClasses: 'text-primary',
    label: t('stock.tableBoxQuantity'),
    field: 'boxQuantity',
  },
  {
    name: 'boxPackaging',
    align: 'center',
    headerClasses: 'text-primary',
    label: t('stock.tableBoxPackaging'),
    field: 'boxPackaging',
  },
  {
    name: 'quantityOutOfBox',
    align: 'center',
    headerClasses: 'text-primary',
    label: t('stock.tableQuantityOutOfBox'),
    field: 'quantityOutOfBox',
  },
  {
    name: 'totalQuantity',
    align: 'center',
    headerClasses: 'text-primary',
    classes: 'text-red',
    label: t('stock.tableTotalQuantity'),
    field: (row) => row.boxQuantity * row.boxPackaging + row.quantityOutOfBox,
  },
]
</script>

<style scoped></style>
