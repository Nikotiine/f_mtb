<template>
  <div class="q-pa-md">
    <div>
      <q-table
        :title="t('weapon.tableTitle')"
        :rows="data ?? []"
        :columns="columns"
        row-key="name"
        :loading="isLoading"
        :rows-per-page-options="[10, 20, 50]"
      >
        <template #top-left>
          <h1 class="text-h6">{{ t('weapon.tableTitle') }}</h1>
        </template>
        <!--    <template #top-right>
      <q-btn :label="t('add')" @click="addRawDialog = true" color="primary" />
    </template>-->
      </q-table>
    </div>
  </div>
  <!--<q-dialog v-model="addRawDialog" persistent>
<q-card>
  <q-card-section class="row items-center q-pb-none">
    <q-space />
    <q-btn icon="close" flat round dense v-close-popup />
  </q-card-section>

  <q-card-section>
    <ammunition-form-view @on-submit-success="(val) => (addRawDialog = false)" />
  </q-card-section>
</q-card>
</q-dialog>-->
</template>
<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import AmmunitionFormView from '@/views/ammunition/AmmunitionFormView.vue'
import { useWeaponsQuery } from '@/composables/useWeapons.ts'
import type { QTableColumn } from 'quasar'
const { data, isLoading, isError, isSuccess } = useWeaponsQuery()
const { t } = useI18n()
const columns: QTableColumn[] = [
  {
    name: 'factory.name',
    label: t('ammunition.factory'),
    align: 'center',
    headerClasses: 'text-primary',
    field: (row) => row?.factory?.name ?? '',
  },
  {
    name: 'name',
    label: t('ammunition.name'),
    align: 'center',
    headerClasses: 'text-primary',
    field: 'name',
  },
  {
    name: 'caliber.name',
    label: t('ammunition.caliber'),
    align: 'center',
    headerClasses: 'text-primary',
    field: (row) => row?.caliber?.name ?? '',
  },
]
</script>

<style scoped></style>
