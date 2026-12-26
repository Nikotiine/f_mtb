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
        <template #top-left>
          <h2 class="text-h6">{{ t('practice.tableTitle') }}</h2>
        </template>
        <template #top-right>
          <q-btn
            v-if="selected.length > 0"
            :label="t('remove')"
            color="negative"
            class="mr-1r"
            :disable="isDeleting || isUpdatingSelection"
            @click="removeRawDialog = true"
          />
          <q-btn :label="t('add')" color="primary" @click="addRawDialog = true" />
        </template>

        <template #header="props">
          <q-tr :props="props">
            <q-th v-for="col in props.cols" :key="col.name" :props="props">
              {{ col.name === 'expand' ? t('practice.details') : col.label }}
            </q-th>
            <q-th auto-width
              ><span class="sr-only">{{ t('select') }}</span></q-th
            >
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
                  :aria-label="
                    t(props.expand ? 'practice.hideDetails' : 'practice.showDetails', {
                      date: dateTimeLocal(props.row.shootingAt),
                      range: props.row.range,
                    })
                  "
                  @click="props.expand = !props.expand"
                />
              </template>
              <template v-else-if="col.name === 'numberOfShots'">
                <q-btn
                  flat
                  no-caps
                  :label="String(col.value)"
                  :disable="isDeleting || updatingIds.has(props.row.id)"
                />
                <q-popup-edit
                  :model-value="props.row.numberOfShots"
                  buttons
                  :label-cancel="t('cancel')"
                  :label-set="t('validate')"
                  @save="(value) => onSaveShots(props.row.id, value)"
                  v-slot="scope"
                >
                  <q-input
                    v-model.number="scope.value"
                    type="number"
                    min="1"
                    step="1"
                    :aria-label="t('practice.numberOfShots')"
                  />
                </q-popup-edit>
              </template>
              <template v-else>
                {{ col.value }}
              </template>
            </q-td>
            <q-td auto-width>
              <q-checkbox
                v-model="props.selected"
                :disable="isDeleting"
                :aria-label="
                  t('practice.selectRow', {
                    date: dateTimeLocal(props.row.shootingAt),
                    range: props.row.range,
                  })
                "
              />
            </q-td>
          </q-tr>

          <q-tr v-show="props.expand" :props="props">
            <q-td colspan="100%">
              <q-slide-transition>
                <div v-if="props.expand" class="">
                  <shootin-practice-expand-composant
                    v-if="getExpandProps(props.row.id)"
                    v-bind="getExpandProps(props.row.id)!"
                    :disabled="updatingIds.has(props.row.id)"
                    @save="(field, value) => onSave(props.row.id, field, value)"
                  />
                </div>
              </q-slide-transition>
            </q-td>
          </q-tr>
        </template>
      </q-table>
    </div>
  </div>
  <q-dialog v-model="addRawDialog" persistent :aria-label="t('practice.formTitle')">
    <q-card style="width: 700px; max-width: calc(100vw - 48px)">
      <q-card-section class="row items-center q-pb-none">
        <q-space />
        <q-btn icon="close" flat round dense :aria-label="t('close')" v-close-popup />
      </q-card-section>

      <q-card-section>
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
  <q-dialog v-model="removeRawDialog" persistent :aria-label="t('practice.removeDialog')">
    <q-card v-if="selected[0]?.stockId != null">
      <q-card-section>{{ t('practice.removeStockQuestion') }}</q-card-section>
      <q-card-actions align="right">
        <q-btn flat :label="t('cancel')" v-close-popup />
        <q-btn
          flat
          :label="t('practice.removeWithoutRestore')"
          :disable="isDeleting"
          @click="onConfirmRemove(false)"
        />
        <q-btn
          color="primary"
          :label="t('practice.removeWithRestore')"
          :disable="isDeleting"
          @click="onConfirmRemove(true)"
        />
      </q-card-actions>
    </q-card>
    <remove-confirm-dialog
      v-else
      message="practice.removeDialog"
      @on-confirm="() => onConfirmRemove()"
    />
  </q-dialog>
</template>
<script setup lang="ts">
import type { ShootingPracticeTableDto } from '@/api/Api.ts'
import { useQuasar, type QTableColumn } from 'quasar'
import { useI18n } from 'vue-i18n'
import { computed, ref } from 'vue'
import {
  useDeleteShootingPracticeMutation,
  useUpdateShootingPracticeMutation,
} from '@/composables/useShootingPractice.ts'
import { dateTimeLocal } from '@/utils/formatter.utils.ts'
import RemoveConfirmDialog from '@/components/dialog/RemoveConfirmDialog.vue'
import ShootingPracticeForm from '@/views/ShootingPratice/ShootingPracticeForm.vue'
import ShootinPracticeExpandComposant, {
  type ShootingPracticeExpandProps,
  type EditablePracticeField,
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
const updatingIds = ref(new Set<number>())
const isUpdatingSelection = computed(() =>
  selected.value.some((row) => updatingIds.value.has(row.id)),
)
const { mutate: deletePractice, isPending: isDeleting } = useDeleteShootingPracticeMutation()
const { mutateAsync: updatePractice } = useUpdateShootingPracticeMutation()

const decimalFields = new Set<EditablePracticeField>(['temperature', 'pressure', 'windSpeed'])
const nonNegativeFields = new Set<EditablePracticeField>([
  'windSpeed',
  'spread',
  'standardDeviation',
  'minAmmoSpeed',
  'maxAmmoSpeed',
  'elevationCorrection',
  'driftCorrection',
])
async function onSave(id: number, field: EditablePracticeField, input: string | number) {
  const practice = props.shootingPractices?.find((row) => row.id === id)
  if (!practice || updatingIds.value.has(id) || isDeleting.value) return

  const error = () =>
    $q.notify({
      type: 'negative',
      message: t('practice.updateError', { field: t(`practice.${field}`) }),
    })
  let value: string | number = input
  if (field === 'shootingAt') {
    const date = new Date(input)
    const localInput = String(input).length === 16 ? `${input}:00` : String(input)
    if (!input || Number.isNaN(date.getTime()) || dateTimeLocal(date) !== localInput) {
      error()
      return
    }
    value = date.toISOString()
  } else if (field !== 'notes' && field !== 'windDirection') {
    const text = String(input).trim()
    const decimal = decimalFields.has(field)
    const validFormat = (decimal ? /^-?\d+(?:\.\d{1,2})?$/ : /^-?\d+$/).test(text)
    value = Number(text)
    if (
      !validFormat ||
      !Number.isFinite(value) ||
      (nonNegativeFields.has(field) && value < 0) ||
      (decimal ? Math.abs(value) > 99999999.99 : value < -2147483648 || value > 2147483647)
    ) {
      error()
      return
    }
  }

  updatingIds.value.add(id)
  try {
    await updatePractice({ ...practice, [field]: value })
  } catch {
    error()
  } finally {
    updatingIds.value.delete(id)
  }
}
async function onSaveShots(id: number, input: number) {
  const practice = props.shootingPractices?.find((row) => row.id === id)
  if (!practice || isDeleting.value || updatingIds.value.has(id)) return
  if (!Number.isInteger(input) || input < 1 || input > 2147483647) {
    $q.notify({ type: 'negative', message: t('practice.shotsInvalid') })
    return
  }
  updatingIds.value.add(id)
  try {
    await updatePractice({ ...practice, numberOfShots: input })
  } catch {
    $q.notify({ type: 'negative', message: t('practice.stockUpdateError') })
  } finally {
    updatingIds.value.delete(id)
  }
}
const onConfirmRemove = (restore?: boolean) => {
  const practice = selected.value[0]
  if (!practice || isDeleting.value || updatingIds.value.has(practice.id)) return

  const request = practice.stockId == null ? practice.id : { id: practice.id, restore }
  deletePractice(request, {
    onSuccess: () => {
      removeRawDialog.value = false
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
