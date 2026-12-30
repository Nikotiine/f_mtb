<template>
  <div class="q-pa-md">
    <route-breadcrumbs />
    <q-table
      :title="t('ammunition.tableTitle')"
      :rows="rows"
      :columns="columns"
      row-key="id"
      :loading="isLoading"
      :selection="isAdmin ? 'single' : 'none'"
      v-model:selected="selected"
      :rows-per-page-options="[10, 20, 50]"
      v-model:pagination="pagination"
    >
      <template #top-left>
        <h1 class="text-h6">{{ t('ammunition.tableTitle') }}</h1>
      </template>
      <template #top-right>
        <q-select
          v-for="name in filterNames"
          :key="name"
          :model-value="filters[name]"
          :options="filterOptions[name]"
          :label="t(`ammunition.${name}`)"
          class="q-mr-sm ammunition-filter"
          dense
          outlined
          clearable
          @update:model-value="(value) => onFilter(name, value)"
        />
        <template v-if="isAdmin">
          <q-btn
            v-if="selected.length"
            class="mr-1r"
            color="negative"
            :label="t('remove')"
            :disable="remove.isPending.value || update.isPending.value"
            @click="removeDialog = true"
          />
          <q-btn :label="t('add')" color="primary" @click="addDialog = true" />
        </template>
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
              :aria-label="t('ammunition.sortBy', { column: col.label })"
            />
            <template v-else>
              {{ col.name === 'expand' ? t('ammunition.details') : col.label }}
            </template>
          </q-th>
          <q-th v-if="isAdmin" auto-width
            ><span class="sr-only">{{ t('select') }}</span></q-th
          >
        </q-tr>
      </template>
      <template #body="props">
        <q-tr :key="`row-${props.row.id}`" :props="props">
          <q-td v-for="col in props.cols" :key="col.name" :props="props">
            <q-btn
              v-if="col.name === 'expand'"
              size="sm"
              color="primary"
              round
              dense
              :icon="props.expand ? 'remove' : 'add'"
              :aria-expanded="props.expand"
              :aria-label="
                t(props.expand ? 'hideDetails' : 'showDetails', {
                  name: ammunitionLabel(props.row),
                })
              "
              @click="props.expand = !props.expand"
            />
            <template v-else>{{ col.value }}</template>
          </q-td>
          <q-td v-if="isAdmin" auto-width>
            <q-checkbox
              v-model="props.selected"
              :disable="remove.isPending.value"
              :aria-label="t('ammunition.selectRow', { name: ammunitionLabel(props.row) })"
            />
          </q-td>
        </q-tr>
        <q-tr v-show="props.expand" :key="`detail-${props.row.id}`" :props="props">
          <q-td colspan="100%">
            <div v-if="props.expand" class="row q-col-gutter-md">
              <div v-for="field in editableFields" :key="field" class="col-12 col-sm-6">
                <span class="text-primary">{{ t(`ammunition.${field}`) }} : </span>
                <template v-if="isAdmin">
                  <q-btn
                    flat
                    no-caps
                    :label="String(props.row[field] ?? '') || t('ammunition.empty')"
                    :aria-label="`${t(`ammunition.${field}`)} : ${props.row[field] ?? ''}`"
                    :disable="update.isPending.value || remove.isPending.value"
                  />
                  <q-popup-edit
                    :model-value="props.row[field] ?? ''"
                    :title="t(`ammunition.${field}`)"
                    :label-cancel="t('cancel')"
                    :label-set="t('validate')"
                    buttons
                    @save="(value) => onSave(props.row.id, field, value)"
                    v-slot="scope"
                  >
                    <q-input
                      v-model="scope.value"
                      dense
                      autofocus
                      :type="field === 'description' ? 'text' : 'number'"
                      :step="
                        field === 'initialSpeed'
                          ? 0.1
                          : field === 'weight'
                            ? 1
                            : field === 'ballisticCoefficient'
                              ? 0.001
                              : undefined
                      "
                      :aria-label="t(`ammunition.${field}`)"
                    />
                  </q-popup-edit>
                </template>
                <template v-else>{{ props.row[field] ?? '' }}</template>
              </div>
            </div>
          </q-td>
        </q-tr>
      </template>
    </q-table>
  </div>
  <q-dialog v-model="addDialog" persistent :aria-label="t('ammunition.create')">
    <q-card style="width: 700px; max-width: calc(100vw - 48px)">
      <q-card-section class="row items-center q-pb-none">
        <q-space />
        <q-btn icon="close" flat round dense :aria-label="t('close')" v-close-popup />
      </q-card-section>
      <q-card-section>
        <ammunition-form-view v-if="addDialog && isAdmin" @on-submit-success="addDialog = false" />
      </q-card-section>
    </q-card>
  </q-dialog>
  <q-dialog v-model="removeDialog" persistent :aria-label="t('ammunition.removeDialog')">
    <remove-confirm-dialog message="ammunition.removeDialog" @on-confirm="onRemove" />
  </q-dialog>
</template>

<script setup lang="ts">
import RouteBreadcrumbs from '@/components/navigation/RouteBreadcrumbs.vue'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useKeycloak } from '@josempgon/vue-keycloak'
import { isAxiosError } from 'axios'
import { useQuasar, type QTableColumn } from 'quasar'
import type { AmmunitionDto, UpdateAmmunitionDto } from '@/api/Api.ts'
import { useAmmunitionMutations, useAmmunitionsQuery } from '@/composables/useAmmunition.ts'
import { ammunitionLabel, validAmmunitionNumber } from '@/utils/ammunition.utils.ts'
import RemoveConfirmDialog from '@/components/dialog/RemoveConfirmDialog.vue'
import AmmunitionFormView from './AmmunitionFormView.vue'

const { t } = useI18n()
const $q = useQuasar()
const { isAuthenticated, roles } = useKeycloak()
const isAdmin = computed(() => isAuthenticated.value && roles.value.includes('MTB_ADMIN'))
const { data, isLoading } = useAmmunitionsQuery()
const { update, remove } = useAmmunitionMutations()
const selected = ref<AmmunitionDto[]>([])
const addDialog = ref(false)
const removeDialog = ref(false)
const editableFields = ['weight', 'ballisticCoefficient', 'initialSpeed', 'description'] as const
type EditableField = (typeof editableFields)[number]

watch(isAdmin, (admin) => {
  if (!admin) {
    selected.value = []
    addDialog.value = false
    removeDialog.value = false
  }
})

async function onSave(id: number, field: EditableField, input: string | number) {
  if (!isAdmin.value || update.isPending.value || remove.isPending.value) return
  const value = String(input).trim()
  if (field !== 'description' && !validAmmunitionNumber(field, value)) {
    const message = {
      initialSpeed: 'ammunition.invalidSpeed',
      weight: 'ammunition.invalidWeight',
      ballisticCoefficient: 'ammunition.invalidCoefficient',
    }[field]
    $q.notify({ type: 'negative', message: t(message) })
    return
  }
  const ammunition: UpdateAmmunitionDto =
    field === 'description' ? { description: value } : { [field]: Number(value) }
  try {
    await update.mutateAsync({ id, ammunition })
    $q.notify({ type: 'positive', message: t('ammunition.updateSuccess') })
  } catch (error) {
    const duplicate =
      isAxiosError(error) && error.response?.data?.message === 'error.ammunition.exist'
    $q.notify({
      type: 'negative',
      message: t(duplicate ? 'ammunition.duplicate' : 'ammunition.updateError'),
    })
  }
}

async function onRemove() {
  const ammunition = selected.value[0]
  if (!isAdmin.value || !ammunition || remove.isPending.value || update.isPending.value) return
  try {
    await remove.mutateAsync(ammunition.id)
    selected.value = []
    $q.notify({ type: 'positive', message: t('ammunition.removeSuccess') })
  } catch (error) {
    const inUse = isAxiosError(error) && error.response?.data?.message === 'error.ammunition.inUse'
    $q.notify({
      type: 'negative',
      message: t(inUse ? 'ammunition.inUse' : 'ammunition.removeError'),
    })
  }
}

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
const compare = (a = '', b = '') => a.localeCompare(b, undefined, { numeric: true })

const filterNames = ['factory', 'caliber'] as const
type FilterName = (typeof filterNames)[number]
const filters = ref<Record<FilterName, string | null>>({ factory: null, caliber: null })
const distinct = (name: FilterName) =>
  [...new Set((data.value ?? []).map((row) => row[name]?.name ?? ''))].filter(Boolean).sort(compare)
const filterOptions = computed(() => ({
  factory: distinct('factory'),
  caliber: distinct('caliber'),
}))
const rows = computed(() =>
  (data.value ?? []).filter((row) =>
    filterNames.every((name) => !filters.value[name] || row[name]?.name === filters.value[name]),
  ),
)
const onFilter = (name: FilterName, value: string | null) => {
  filters.value[name] = value
  pagination.value.page = 1
  // une ligne masquée par le filtre ne doit pas rester sélectionnée pour suppression
  selected.value = []
}
// la dernière munition d'une marque ou d'un calibre supprimée ne doit pas laisser un tableau vide
watch(filterOptions, (options) => {
  for (const name of filterNames) {
    const value = filters.value[name]
    if (value && !options[name].includes(value)) filters.value[name] = null
  }
})

const columns: QTableColumn[] = [
  { name: 'expand', label: '', field: 'id', align: 'left' },
  {
    name: 'factory',
    label: t('ammunition.factory'),
    align: 'center',
    field: (row: AmmunitionDto) => row.factory?.name ?? '',
    sortable: true,
    sort: (a: string, b: string, rowA: AmmunitionDto, rowB: AmmunitionDto) =>
      compare(a, b) || compare(rowA.caliber?.name, rowB.caliber?.name),
  },
  { name: 'name', label: t('ammunition.name'), align: 'center', field: 'name' },
  {
    name: 'caliber',
    label: t('ammunition.caliber'),
    align: 'center',
    field: (row: AmmunitionDto) => row.caliber?.name ?? '',
    sortable: true,
    sort: (a: string, b: string, rowA: AmmunitionDto, rowB: AmmunitionDto) =>
      compare(a, b) || compare(rowA.factory?.name, rowB.factory?.name),
  },
]
</script>
<style scoped>
.ammunition-filter {
  min-width: 12rem;
}
</style>
