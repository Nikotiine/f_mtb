<template>
  <h1>{{ t('stock.tableTitle') }}</h1>
  <div class="q-pa-md">
    <q-table
      :title="t('stock.in')"
      :rows="data ?? []"
      :columns="columns"
      row-key="name"
      :loading="isLoading"
    />
  </div>
</template>
<script setup lang="ts">
import { useStocks } from '@/composables/useStock.ts'
import type { QTableColumn } from 'quasar'
import { useI18n } from 'vue-i18n'
import type { AmmunitionStockCreateDto } from '@/api/Api.ts'
const { t } = useI18n()
const { data, isLoading, isError, isSuccess } = useStocks()
const u: AmmunitionStockCreateDto
const columns: QTableColumn[] = [
  {
    name: 'ammunition.name',
    label: 'Munition',
    align: 'center',
    field: 'ammunition.name',
  },
  {
    name: 'boxQuantity',
    align: 'center',
    label: 'Total de boite',
    field: 'boxQuantity',
  },
  {
    name: 'boxPackaging',
    align: 'center',
    label: 'Quantite par boite',
    field: 'boxPackaging',
  },
  {
    name: 'quantityOutOfBox',
    align: 'center',
    label: 'Hors boite',
    field: 'quantityOutOfBox',
  },
]
</script>

<style scoped></style>
