<template>
  <div class="q-pa-md">
    <div>
      <q-table
        :title="t('ammunition.tableTitle')"
        :rows="data ?? []"
        :columns="columns"
        row-key="name"
        :loading="isLoading"
        :rows-per-page-options="[10, 20, 50]"
      >
        <template #top-left>
          <h1 class="text-h6">{{ t('ammunition.tableTitle') }}</h1>
        </template>
        <template #top-right>
          <q-btn :label="t('add')" @click="addRawDialog = true" color="primary" />
        </template>
      </q-table>
    </div>
  </div>
  <q-dialog v-model="addRawDialog" persistent :aria-label="t('ammunition.create')">
    <q-card style="width: 700px; max-width: calc(100vw - 48px)">
      <q-card-section class="row items-center q-pb-none">
        <q-space />
        <q-btn icon="close" flat round dense :aria-label="t('close')" v-close-popup />
      </q-card-section>

      <q-card-section>
        <ammunition-form-view @on-submit-success="(val) => (addRawDialog = false)" />
      </q-card-section>
    </q-card>
  </q-dialog>
</template>
<script setup lang="ts">
import AmmunitionFormView from '@/views/ammunition/AmmunitionFormView.vue'
import { useI18n } from 'vue-i18n'
import { ref } from 'vue'
import { useAmmunitionsQuery } from '@/composables/useAmmunition.ts'
import type { QTableColumn } from 'quasar'
const { t } = useI18n()
const addRawDialog = ref(false)
const { data, isLoading, isError, isSuccess } = useAmmunitionsQuery()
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
  {
    name: 'initialSpeed',
    label: t('ammunition.initialSpeed'),
    align: 'center',
    headerClasses: 'text-primary',
    field: 'initialSpeed',
  },
  {
    name: 'description',
    label: t('ammunition.description'),
    align: 'center',
    headerClasses: 'text-primary',
    field: 'description',
  },
]
</script>
<style scoped></style>
