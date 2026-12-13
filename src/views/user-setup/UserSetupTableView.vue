<template>
  <div class="q-pa-md">
    <div>
      <q-table
        :title="t('setup.tableTitle')"
        :rows="data ?? []"
        :columns="columns"
        row-key="name"
        :loading="isLoading"
        :rows-per-page-options="[10, 20, 50]"
        @row-click="(evt, row) => onRowClick(row)"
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
        <user-setup-form-view @on-submit-success="(val) => (addRawDialog = false)" />
      </q-card-section>
    </q-card>
  </q-dialog>
</template>
<script setup lang="ts">
import AmmunitionFormView from '@/views/ammunition/AmmunitionFormView.vue'
import UserSetupFormView from '@/views/user-setup/UserSetupFormView.vue'
import { ref } from 'vue'
import { useUserSetupQuery } from '@/composables/useUserSetup.ts'
import { useI18n } from 'vue-i18n'
import type { QTableColumn } from 'quasar'
import type { UserSetupDto } from '@/api/Api.ts'
import { useRouter } from 'vue-router'
const { t } = useI18n()
const addRawDialog = ref(false)
const router = useRouter()
const { data, isLoading, isError, isSuccess } = useUserSetupQuery()
const onRowClick = (row: UserSetupDto) => {
  router.push({
    name: 'setup-detail',
    params: {
      id: row.id,
    },
  })
}
const columns: QTableColumn[] = [
  {
    name: 'weapon.name',
    label: t('setup.weapon'),
    align: 'center',
    headerClasses: 'text-primary',
    field: (row) => row?.weapon?.name ?? '',
  },
  {
    name: 'weapon.factory.name',
    label: t('setup.factory'),
    align: 'center',
    headerClasses: 'text-primary',
    field: (row) => row?.weapon?.factory?.name ?? '',
  },
  {
    name: 'optic.name',
    label: t('setup.optic'),
    align: 'center',
    headerClasses: 'text-primary',
    field: (row) => row?.optic?.name ?? '',
  },
  {
    name: 'weapon.factory.name',
    label: t('setup.factory'),
    align: 'center',
    headerClasses: 'text-primary',
    field: (row) => row?.optic?.factory?.name ?? '',
  },
]
</script>

<style scoped></style>
