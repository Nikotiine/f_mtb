<template>
  <div class="q-pa-md">
    <route-breadcrumbs />
    <div>
      <q-table
        :title="t('setup.tableTitle')"
        :rows="data ?? []"
        :columns="columns"
        row-key="id"
        :loading="isLoading"
        :rows-per-page-options="[10, 20, 50]"
        @row-click="(evt, row) => onRowClick(row)"
      >
        <template #top-left>
          <h1 class="text-h6">{{ t('setup.tableTitle') }}</h1>
        </template>
        <template #top-right>
          <q-btn :label="t('add')" @click="addRawDialog = true" color="primary" />
        </template>
        <template #body-cell-weaponName="cell">
          <q-td :props="cell">
            <q-btn
              flat
              no-caps
              :label="cell.value || t('setup.view')"
              :aria-label="t('setup.viewDetails', { name: cell.value })"
              @click.stop="onRowClick(cell.row)"
            />
          </q-td>
        </template>
        <template #body-cell-totalShots="cell">
          <q-td :props="cell" @click.stop>
            <q-btn
              flat
              no-caps
              :label="String(cell.row.totalShots)"
              :aria-label="`${cell.row.totalShots} - ${t('setup.updateShotCount')}`"
              :disable="updatingIds.has(cell.row.id)"
            />
            <q-popup-edit
              :model-value="cell.row.totalShots"
              :disable="updatingIds.has(cell.row.id)"
              :title="t('setup.updateShotCount')"
              :label-cancel="t('cancel')"
              :label-set="t('validate')"
              buttons
              #default="scope"
              @save="(value) => onSaveShotCount(cell.row, value)"
            >
              <q-input
                v-model="scope.value"
                type="number"
                step="1"
                dense
                autofocus
                :aria-label="t('setup.totalShots')"
              />
            </q-popup-edit>
          </q-td>
        </template>
      </q-table>
    </div>
  </div>
  <q-dialog v-model="addRawDialog" persistent :aria-label="t('setup.create')">
    <q-card style="width: 700px; max-width: calc(100vw - 48px)">
      <q-card-section class="row items-center q-pb-none">
        <q-space />
        <q-btn icon="close" flat round dense :aria-label="t('close')" v-close-popup />
      </q-card-section>

      <q-card-section>
        <user-setup-form-view @on-submit-success="(val) => (addRawDialog = false)" />
      </q-card-section>
    </q-card>
  </q-dialog>
</template>
<script setup lang="ts">
import RouteBreadcrumbs from '@/components/navigation/RouteBreadcrumbs.vue'
import UserSetupFormView from '@/views/user-setup/UserSetupFormView.vue'
import { ref } from 'vue'
import { useUpdateSetupShotCountMutation, useUserSetupQuery } from '@/composables/useUserSetup.ts'
import { useI18n } from 'vue-i18n'
import { type QTableColumn, useQuasar } from 'quasar'
import type { UserSetupDto } from '@/api/Api.ts'
import { useRouter } from 'vue-router'

const { t } = useI18n()
const $q = useQuasar()
const addRawDialog = ref(false)
const router = useRouter()
const { data, isLoading } = useUserSetupQuery()
const { mutateAsync: updateShotCount } = useUpdateSetupShotCountMutation()
const updatingIds = ref(new Set<number>())
const onSaveShotCount = async (row: UserSetupDto, input: string | number) => {
  if (updatingIds.value.has(row.id)) return
  const totalShots = Number(input)
  if (
    !Number.isSafeInteger(totalShots) ||
    totalShots <= row.recordedShots ||
    totalShots > 2147483647
  ) {
    $q.notify({
      type: 'negative',
      message: t('setup.shotCountInvalid', { count: row.recordedShots }),
    })
    return
  }
  updatingIds.value.add(row.id)
  try {
    await updateShotCount({ id: row.id, totalShots })
  } catch {
    $q.notify({ type: 'negative', message: t('setup.shotCountError') })
  } finally {
    updatingIds.value.delete(row.id)
  }
}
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
    name: 'weaponName',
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
  {
    name: 'totalShots',
    label: t('setup.totalShots'),
    align: 'center',
    headerClasses: 'text-primary',
    field: 'totalShots',
  },
]
</script>

<style scoped></style>
