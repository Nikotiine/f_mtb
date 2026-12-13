<template>
  <div class="q-pa-md">
    <div>
      <q-table
        :title="t('setup.tableTitle')"
        :rows="props.shootingPractices ?? []"
        :columns="columns"
        row-key="name"
        :loading="props.isLoading"
        :rows-per-page-options="[10, 20, 50]"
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
        <shooting-practice-form
          @on-submit-success="(val) => (addRawDialog = false)"
          :caliber-id="props.caliberId"
          :user-setup-id="props.userSetupId"
          :weapon-id="props.weaponId"
        />
      </q-card-section>
    </q-card>
  </q-dialog>
</template>
<script setup lang="ts">
import type { ShootingPracticeDto } from '@/api/Api.ts'
import type { QTableColumn } from 'quasar'
import { useI18n } from 'vue-i18n'
import UserSetupFormView from '@/views/user-setup/UserSetupFormView.vue'
import { ref } from 'vue'
import ShootingPracticeForm from '@/views/ShootingPratice/ShootingPracticeForm.vue'
const { t } = useI18n()
const props = defineProps<{
  shootingPractices: ShootingPracticeDto[] | undefined
  isLoading: boolean
  caliberId: number
  userSetupId: number
  weaponId: number
}>()

const addRawDialog = ref(false)
const columns: QTableColumn[] = [
  {
    name: 'numberOfShots',
    label: t('setup.numberOfShots'),
    align: 'center',
    headerClasses: 'text-primary',
    field: (row) => row?.numberOfShots ?? '',
  },
  {
    name: 'range',
    label: t('setup.range'),
    align: 'center',
    headerClasses: 'text-primary',
    field: (row) => row?.range ?? '',
  },
  {
    name: 'distance',
    label: t('setup.distance'),
    align: 'center',
    headerClasses: 'text-primary',
    field: (row) => row?.distance ?? '',
  },
  {
    name: 'ammuntion.factory.name',
    label: t('setup.factory'),
    align: 'center',
    headerClasses: 'text-primary',
    field: (row) => row?.ammuntion.factory?.name ?? '',
  },
  {
    name: 'ammuntion.name',
    label: t('setup.factory'),
    align: 'center',
    headerClasses: 'text-primary',
    field: (row) => row?.ammuntion?.name ?? '',
  },
]
</script>

<style scoped></style>
