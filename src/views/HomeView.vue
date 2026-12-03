<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useCalibersQuery } from '@/composables/useCaliber.ts'

const { data, isLoading, isError, isSuccess } = useCalibersQuery()
const { t } = useI18n()
const columns = [
  {
    name: 'name',
    required: true,
    label: 'name',
    align: 'left',
    field: 'name',
  },
  {
    name: 'reference',
    align: 'center',
    label: 'reference',
    field: 'reference',
  },
]
</script>

<template>
  <h1>{{ t('title') }}</h1>
  <div class="q-pa-md">
    <q-table
      title="Treats"
      :rows="data ?? []"
      :columns="columns"
      row-key="name"
      :loading="isLoading"
    />
  </div>
</template>
