<template>
  <div class="q-pa-md">
    <div>
      <q-table
        :title="t('practice.tableTitle')"
        :rows="props.shootingPractices ?? []"
        :columns="columns"
        row-key="id"
        :loading="props.isLoading"
        :rows-per-page-options="[10, 20, 50]"
        selection="single"
        v-model:selected="selected"
        flat
      >
        <template #top-right>
          <q-btn
            v-if="selected.length > 0"
            :label="t('remove')"
            color="negative"
            class="mr-1r"
            :disable="isDeleting"
            @click="removeRawDialog = true"
          />
          <q-btn :label="t('add')" color="primary" @click="addRawDialog = true" />
        </template>

        <template #header="props">
          <q-tr :props="props">
            <q-th v-for="col in props.cols" :key="col.name" :props="props">
              {{ col.label }}
            </q-th>
            <q-th auto-width />
          </q-tr>
        </template>

        <template #body="props">
          <q-tr :props="props">
            <q-td
              v-for="col in props.cols"
              :key="col.name"
              :props="props"
              :auto-width="col.name === 'expand'"
            >
              <template v-if="col.name === 'expand'">
                <q-btn
                  size="sm"
                  color="primary"
                  round
                  dense
                  :icon="props.expand ? 'remove' : 'add'"
                  :aria-expanded="props.expand"
                  @click="props.expand = !props.expand"
                />
              </template>
              <template v-else>
                {{ col.value }}
              </template>
            </q-td>
            <q-td auto-width>
              <q-checkbox v-model="props.selected" :disable="isDeleting" />
            </q-td>
          </q-tr>

          <q-tr v-show="props.expand" :props="props">
            <q-td colspan="100%">
              <q-slide-transition>
                <div v-if="props.expand" class="">
                  <shootin-practice-expand-composant
                    v-if="getExpandProps(props.row.id)"
                    v-bind="getExpandProps(props.row.id)!"
                  />
                </div>
              </q-slide-transition>
            </q-td>
          </q-tr>
        </template>
      </q-table>
    </div>
  </div>
  <q-dialog v-model="addRawDialog" persistent>
    <q-card style="width: 800px; max-width: 100vw">
      <q-card-section class="row items-center q-pb-none">
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section style="width: 800px; max-width: 90vw">
        <shooting-practice-form
          @on-submit-success="(val) => (addRawDialog = false)"
          :caliber-id="props.caliberId"
          :user-setup-id="props.userSetupId"
          :weapon-id="props.weaponId"
          :user-sub-id="props.userSubId"
        />
      </q-card-section>
    </q-card>
  </q-dialog>
  <q-dialog v-model="removeRawDialog" persistent>
    <remove-confirm-dialog message="practice.removeDialog" @on-confirm="onConfirmRemove" />
  </q-dialog>
</template>
<script setup lang="ts">
import type { ShootingPracticeTableDto } from '@/api/Api.ts'
import { useQuasar, type QTableColumn } from 'quasar'
import { useI18n } from 'vue-i18n'
import { computed, ref } from 'vue'
import { useDeleteShootingPracticeMutation } from '@/composables/useShootingPractice.ts'
import RemoveConfirmDialog from '@/components/dialog/RemoveConfirmDialog.vue'
import ShootingPracticeForm from '@/views/ShootingPratice/ShootingPracticeForm.vue'
import ShootinPracticeExpandComposant, {
  type ShootingPracticeExpandProps,
} from '@/components/userSetup/ShootinPracticeExpandComposant.vue'

const { t } = useI18n()
const $q = useQuasar()
const props = defineProps<{
  shootingPractices: ShootingPracticeTableDto[] | undefined
  isLoading: boolean
  caliberId: number
  userSetupId: number
  weaponId: number
  userSubId: string
}>()

const expandPropsById = computed<Record<number, ShootingPracticeExpandProps>>(() => {
  const result: Record<number, ShootingPracticeExpandProps> = {}

  for (const practice of props.shootingPractices ?? []) {
    result[practice.id] = {
      pressure: practice.pressure,
      temperature: practice.temperature,
      humidity: practice.humidity,
      windSpeed: practice.windSpeed,
      windDirection: practice.windDirection,
      notes: practice.notes,
      shootingAt: practice.shootingAt,
      driftCorrection: practice.driftCorrection,
      elevationCorrection: practice.elevationCorrection,
      maxAmmoSpeed: practice.maxAmmoSpeed,
      minAmmoSpeed: practice.minAmmoSpeed,
      spread: practice.spread,
      standardDeviation: practice.standardDeviation,
    }
  }

  return result
})
const getExpandProps = (id: number): ShootingPracticeExpandProps | null => {
  return expandPropsById.value[id] ?? null
}
const normalizedDistanceField = (row: ShootingPracticeTableDto) => {
  return `${row.distance} metres`
}
const normalizedNumberOfShotsField = (row: ShootingPracticeTableDto) => {
  return `${row.numberOfShots} tirs`
}
const addRawDialog = ref(false)
const removeRawDialog = ref(false)
const selected = ref<ShootingPracticeTableDto[]>([])
const { mutate: deletePractice, isPending: isDeleting } = useDeleteShootingPracticeMutation()
const onConfirmRemove = () => {
  const practice = selected.value[0]
  if (!practice || isDeleting.value) return

  deletePractice(practice.id, {
    onSuccess: () => {
      selected.value = []
      $q.notify({ type: 'positive', message: t('practice.removeSuccess') })
    },
    onError: () => {
      $q.notify({ type: 'negative', message: t('practice.removeError') })
    },
  })
}
const columns: QTableColumn[] = [
  { name: 'expand', label: '', field: 'expand' },
  {
    name: 'numberOfShots',
    label: t('practice.numberOfShots'),
    align: 'center',
    headerClasses: 'text-primary',
    field: normalizedNumberOfShotsField,
  },
  {
    name: 'range',
    label: t('practice.range'),
    align: 'center',
    headerClasses: 'text-primary',
    field: (row) => row?.range ?? '',
  },
  {
    name: 'distance',
    label: t('practice.distance'),
    align: 'center',
    headerClasses: 'text-primary',
    field: normalizedDistanceField,
  },
  {
    name: 'ammunition',
    label: t('practice.ammunition'),
    align: 'center',
    headerClasses: 'text-primary',
    field: 'ammunition',
  },
]
</script>

<style scoped></style>
