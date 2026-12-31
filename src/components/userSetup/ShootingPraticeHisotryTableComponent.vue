<template>
  <div ref="root" class="q-pa-md">
    <div>
      <q-table
        v-model:pagination="pagination"
        v-model:expanded="expanded"
        :title="t('practice.tableTitle')"
        :rows="rows"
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
          <q-select
            v-for="name in filterNames"
            :key="name"
            :model-value="filters[name]"
            :options="filterOptions[name]"
            :label="t(`practice.${name}`)"
            class="q-mr-sm practice-filter"
            dense
            outlined
            clearable
            @update:model-value="(value) => onFilter(name, value)"
          />
          <q-btn
            v-if="selected.length > 0"
            :label="t('remove')"
            color="negative"
            class="mr-1r"
            :disable="isDeleting || isUpdatingSelection"
            @click="removeRawDialog = true"
          />
          <q-btn :label="t('add')" color="primary" @click="emit('add', $event)" />
        </template>

        <template #header="props">
          <q-tr :props="props">
            <q-th
              v-for="col in props.cols"
              :key="col.name"
              :props="props"
              :aria-sort="col.sortable ? ariaSort(col.name) : undefined"
            >
              <!-- le clic remonte à l'en-tête, qui trie ; le bouton rend le tri accessible au clavier -->
              <q-btn
                v-if="col.sortable"
                flat
                dense
                no-caps
                :label="col.label"
                :aria-label="t('practice.sortBy', { column: col.label })"
              />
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
                  :data-practice-id="props.row.id"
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
                    :shot-count="props.row.shotCount"
                    :disabled="updatingIds.has(props.row.id)"
                    @save="(field, value) => onSave(props.row.id, field, value)"
                    @import="(session) => onImport(props.row.id, session)"
                    :chart-to="chartRoute(props.row.id)"
                  />
                </div>
              </q-slide-transition>
            </q-td>
          </q-tr>
        </template>
      </q-table>
    </div>
  </div>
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
import { computed, nextTick, ref, watch } from 'vue'
import {
  useDeleteShootingPracticeMutation,
  useImportShootingShotsMutation,
  useUpdateShootingPracticeMutation,
} from '@/composables/useShootingPractice.ts'
import type { XeroSession } from '@/utils/xeroCsv.utils.ts'
import { dateTimeLocal } from '@/utils/formatter.utils.ts'
import RemoveConfirmDialog from '@/components/dialog/RemoveConfirmDialog.vue'
import ShootinPracticeExpandComposant, {
  type ShootingPracticeExpandProps,
  type EditablePracticeField,
} from '@/components/userSetup/ShootinPracticeExpandComposant.vue'

const { t } = useI18n()
const $q = useQuasar()
const props = defineProps<{
  shootingPractices: ShootingPracticeTableDto[] | undefined
  isLoading: boolean
  setupId: number
  openPracticeId?: number
  stockId?: number
}>()
const emit = defineEmits<{ add: [event: Event] }>()
const chartRoute = (practiceId: number) => ({
  name: 'shooting-practice-speed-chart',
  params: { id: props.setupId, practiceId },
  ...(props.stockId && { query: { stock: props.stockId } }),
})

const root = ref<HTMLElement>()
const pagination = ref({
  sortBy: null as string | null,
  descending: false,
  page: 1,
  rowsPerPage: 10,
})
const ariaSort = (column: string) => {
  if (pagination.value.sortBy !== column) return 'none'
  return pagination.value.descending ? 'descending' : 'ascending'
}

const filterNames = ['range', 'ammunition'] as const
type FilterName = (typeof filterNames)[number]
const filters = ref<Record<FilterName, string | null>>({ range: null, ammunition: null })
const distinct = (name: FilterName) =>
  [...new Set((props.shootingPractices ?? []).map((row) => row[name]))].sort((a, b) =>
    a.localeCompare(b),
  )
const filterOptions = computed(() => ({
  range: distinct('range'),
  ammunition: distinct('ammunition'),
}))
const rows = computed(() =>
  (props.shootingPractices ?? []).filter((row) =>
    filterNames.every((name) => !filters.value[name] || row[name] === filters.value[name]),
  ),
)
const onFilter = (name: FilterName, value: string | null) => {
  filters.value[name] = value
  pagination.value.page = 1
  // une séance masquée par le filtre ne doit pas rester sélectionnée pour suppression
  selected.value = []
}
// la dernière séance d'un stand ou d'une munition supprimée ne doit pas laisser un tableau vide
watch(filterOptions, (options) => {
  for (const name of filterNames) {
    const value = filters.value[name]
    if (value && !options[name].includes(value)) filters.value[name] = null
  }
})
const expanded = ref<number[]>([])
let openedId: number | undefined

watch(
  [() => props.openPracticeId, () => props.shootingPractices],
  async ([id, practices]) => {
    // une seule ouverture par séance demandée : un rafraîchissement ne doit pas la redéplier
    if (!id || id === openedId) return
    const index = practices?.findIndex((row) => row.id === id) ?? -1
    if (index < 0) return
    openedId = id
    // la page calculée suppose la liste complète, dans son ordre d'origine
    filters.value = { range: null, ammunition: null }
    pagination.value.sortBy = null
    const { rowsPerPage } = pagination.value
    pagination.value.page = rowsPerPage ? Math.floor(index / rowsPerPage) + 1 : 1
    expanded.value = [id]
    await nextTick()
    const toggle = root.value?.querySelector<HTMLElement>(`[data-practice-id="${id}"]`)
    toggle?.scrollIntoView?.({ block: 'center' })
    toggle?.focus({ preventScroll: true })
  },
  { immediate: true },
)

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
      zeroingDistance: practice.zeroingDistance,
      driftCorrection: practice.driftCorrection,
      elevationCorrection: practice.elevationCorrection,
      maxAmmoSpeed: practice.maxAmmoSpeed,
      minAmmoSpeed: practice.minAmmoSpeed,
      spread: practice.spread,
      standardDeviation: practice.standardDeviation,
      averageSpeed: practice.averageSpeed,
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
const removeRawDialog = ref(false)
const selected = ref<ShootingPracticeTableDto[]>([])
const updatingIds = ref(new Set<number>())
const isUpdatingSelection = computed(() =>
  selected.value.some((row) => updatingIds.value.has(row.id)),
)
const { mutate: deletePractice, isPending: isDeleting } = useDeleteShootingPracticeMutation()
const { mutateAsync: updatePractice } = useUpdateShootingPracticeMutation()
const { mutateAsync: importShots } = useImportShootingShotsMutation()

const speedFields: EditablePracticeField[] = [
  'spread',
  'standardDeviation',
  'minAmmoSpeed',
  'maxAmmoSpeed',
  'averageSpeed',
]
const decimalFields = new Set<EditablePracticeField>([
  'temperature',
  'pressure',
  'windSpeed',
  ...speedFields,
])
const nonNegativeFields = new Set<EditablePracticeField>(['windSpeed', ...speedFields])

function onImport(id: number, session: XeroSession) {
  const practice = props.shootingPractices?.find((row) => row.id === id)
  if (!practice || updatingIds.value.has(id) || isDeleting.value) return

  const { shootingAt, ...data } = session
  const warnings: string[] = []
  if (data.shots.length !== practice.numberOfShots)
    warnings.push(
      t('practice.importCountMismatch', {
        file: data.shots.length,
        session: practice.numberOfShots,
      }),
    )
  if (shootingAt && shootingAt.slice(0, 10) !== dateTimeLocal(practice.shootingAt).slice(0, 10))
    warnings.push(t('practice.importDateMismatch'))
  // les tirs ne sont importés qu'avec leurs vitesses : des vitesses à zéro signifient rien à écraser
  if (speedFields.some((field) => Number(practice[field as keyof typeof practice])))
    warnings.push(t('practice.importReplace'))

  const save = async () => {
    if (updatingIds.value.has(id)) return
    updatingIds.value.add(id)
    try {
      await importShots({ ...data, id, version: practice.version })
      $q.notify({
        type: 'positive',
        message: t('practice.importedShots', { count: data.shots.length }),
      })
    } catch {
      $q.notify({ type: 'negative', message: t('practice.importError') })
    } finally {
      updatingIds.value.delete(id)
    }
  }

  if (!warnings.length) return save()
  $q.dialog({
    title: t('practice.importCsv'),
    message: warnings.join(' '),
    cancel: { flat: true, label: t('cancel') },
    ok: { color: 'primary', label: t('validate') },
    persistent: true,
  }).onOk(save)
}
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
    sortable: true,
    sort: (_a, _b, rowA, rowB) => rowA.numberOfShots - rowB.numberOfShots,
  },
  {
    name: 'range',
    label: t('practice.range'),
    align: 'center',
    headerClasses: 'text-primary',
    field: (row) => row?.range ?? '',
    sortable: true,
    sort: (a: string, b: string) => a.localeCompare(b),
  },
  {
    name: 'distance',
    label: t('practice.distance'),
    align: 'center',
    headerClasses: 'text-primary',
    field: normalizedDistanceField,
    sortable: true,
    sort: (_a, _b, rowA, rowB) => rowA.distance - rowB.distance,
  },
  {
    name: 'ammunition',
    label: t('practice.ammunition'),
    align: 'center',
    headerClasses: 'text-primary',
    field: 'ammunition',
    sortable: true,
    sort: (a: string, b: string) => a.localeCompare(b),
  },
]
</script>
<style scoped>
.practice-filter {
  min-width: 12rem;
}
</style>
