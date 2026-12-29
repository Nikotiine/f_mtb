<template>
  <form-drawer-layout :open="drawerOpen" :label="t('optic.create')">
    <div class="q-pa-md">
      <route-breadcrumbs />
      <q-table
        :title="t('optic.tableTitle')"
        :rows="data ?? []"
        :columns="columns"
        row-key="id"
        :loading="isLoading"
        :selection="isAdmin ? 'single' : 'none'"
        v-model:selected="selected"
        :rows-per-page-options="[10, 20, 50]"
      >
        <template #top-left>
          <h1 class="text-h6">{{ t('optic.tableTitle') }}</h1>
        </template>
        <template #top-right>
          <template v-if="isAdmin">
            <q-btn
              v-if="selected.length"
              class="mr-1r"
              color="negative"
              :label="t('remove')"
              :disable="remove.isPending.value || update.isPending.value"
              @click="removeDialog = true"
            />
            <q-btn :label="t('add')" color="primary" @click="openDrawer" />
          </template>
        </template>
        <template #header="props">
          <q-tr :props="props">
            <q-th v-for="col in props.cols" :key="col.name" :props="props">
              {{ col.name === 'expand' ? t('optic.details') : col.label }}
            </q-th>
            <q-th v-if="isAdmin" auto-width
              ><span class="sr-only">{{ t('select') }}</span></q-th
            >
          </q-tr>
        </template>
        <template #body="props">
          <q-tr :props="props">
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
                  t(props.expand ? 'hideDetails' : 'showDetails', { name: opticLabel(props.row) })
                "
                @click="props.expand = !props.expand"
              />
              <template v-else>{{ col.value }}</template>
            </q-td>
            <q-td v-if="isAdmin" auto-width>
              <q-checkbox
                v-model="props.selected"
                :disable="remove.isPending.value"
                :aria-label="t('optic.selectRow', { name: opticLabel(props.row) })"
              />
            </q-td>
          </q-tr>
          <q-tr v-show="props.expand" :props="props">
            <q-td colspan="100%">
              <div v-if="props.expand" style="display: grid; gap: 16px">
                <div v-for="fields in fieldRows" :key="fields[0]" class="row q-col-gutter-md">
                  <div v-for="field in fields" :key="field" class="col-12 col-sm-6 col-md-3">
                    <span class="text-primary">{{ t(`optic.${field}`) }} : </span>
                    <template v-if="isAdmin">
                      <q-btn
                        flat
                        no-caps
                        :label="display(props.row, field) || t('optic.empty')"
                        :aria-label="`${t(`optic.${field}`)} : ${display(props.row, field)}`"
                        :disable="update.isPending.value || remove.isPending.value"
                      />
                      <q-popup-edit
                        :model-value="props.row[field] ?? ''"
                        :title="t(`optic.${field}`)"
                        :label-cancel="t('cancel')"
                        :label-set="t('validate')"
                        buttons
                        @save="(value) => onSave(props.row, field, value)"
                        v-slot="scope"
                      >
                        <q-select
                          v-if="field in selectOptions"
                          v-model="scope.value"
                          dense
                          autofocus
                          :options="selectOptions[field as SelectField]"
                          :option-label="field === 'factory' ? 'name' : undefined"
                          :aria-label="t(`optic.${field}`)"
                        />
                        <q-input
                          v-else
                          v-model="scope.value"
                          dense
                          autofocus
                          :type="isNumberField(field) ? 'number' : 'text'"
                          :min="isNumberField(field) ? 0 : undefined"
                          :step="isNumberField(field) ? 1 : undefined"
                          :aria-label="t(`optic.${field}`)"
                        />
                      </q-popup-edit>
                    </template>
                    <template v-else>{{ display(props.row, field) }}</template>
                  </div>
                </div>
              </div>
            </q-td>
          </q-tr>
        </template>
      </q-table>
    </div>
    <template #drawer>
      <div ref="drawerContent">
        <optic-form-view
          v-if="drawerOpen && isAdmin"
          ref="opticForm"
          @on-submit-success="closeDrawer"
          @close="closeDrawer"
        />
      </div>
    </template>
  </form-drawer-layout>
  <q-dialog v-model="removeDialog" persistent :aria-label="t('optic.removeDialog')">
    <remove-confirm-dialog message="optic.removeDialog" @on-confirm="onRemove" />
  </q-dialog>
</template>

<script setup lang="ts">
import RouteBreadcrumbs from '@/components/navigation/RouteBreadcrumbs.vue'
import FormDrawerLayout from '@/components/layout/FormDrawerLayout.vue'
import { computed, nextTick, ref, watch } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useKeycloak } from '@josempgon/vue-keycloak'
import { isAxiosError } from 'axios'
import { useQuasar, type QTableColumn } from 'quasar'
import {
  UpdateOpticDtoFocalPlanEnum,
  UpdateOpticDtoOpticUnitEnum,
  type FactoryDto,
  type OpticDto,
  type UpdateOpticDto,
} from '@/api/Api.ts'
import { useFactory } from '@/composables/useFactory.ts'
import {
  useOpticsQuery,
  useRemoveOpticMutation,
  useUpdateOpticMutation,
} from '@/composables/useOptics.ts'
import {
  opticLabel,
  opticNumberFields,
  opticZoomLens,
  validOpticInteger,
  type OpticNumberField,
} from '@/utils/optic.utils.ts'
import RemoveConfirmDialog from '@/components/dialog/RemoveConfirmDialog.vue'
import OpticFormView from './OpticFormView.vue'

const { t } = useI18n()
const $q = useQuasar()
const { isAuthenticated, roles } = useKeycloak()
const isAdmin = computed(() => isAuthenticated.value && roles.value.includes('MTB_ADMIN'))
const { data, isLoading } = useOpticsQuery()
const { data: factories } = useFactory()
const update = useUpdateOpticMutation()
const remove = useRemoveOpticMutation()
const selected = ref<OpticDto[]>([])
const drawerOpen = ref(false)
const drawerContent = ref<HTMLElement | null>(null)
const opticForm = ref<InstanceType<typeof OpticFormView> | null>(null)
let opener: HTMLElement | null = null
const removeDialog = ref(false)
const fieldRows = [
  ['factory', 'name', 'focalPlan', 'opticUnit'],
  ['minZoom', 'maxZoom', 'lensDiameter', 'bodyDiameter'],
  ['maxElevation', 'maxDrift', 'clickValue'],
] as const
type EditableField = (typeof fieldRows)[number][number]
const selectOptions = computed(() => ({
  factory: factories.value ?? [],
  opticUnit: Object.values(UpdateOpticDtoOpticUnitEnum),
  focalPlan: Object.values(UpdateOpticDtoFocalPlanEnum),
}))
type SelectField = keyof typeof selectOptions.value

watch(isAdmin, (admin) => {
  if (!admin) {
    selected.value = []
    drawerOpen.value = false
    removeDialog.value = false
  }
})

async function openDrawer(event: Event) {
  opener = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
  drawerOpen.value = true
  await nextTick()
  drawerContent.value?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true })
}

async function closeDrawer() {
  drawerOpen.value = false
  await nextTick()
  opener?.focus({ preventScroll: true })
}

onBeforeRouteLeave(
  async () => !drawerOpen.value || !opticForm.value || (await opticForm.value.confirmDiscard()),
)

function isNumberField(field: EditableField): field is OpticNumberField {
  return (opticNumberFields as readonly string[]).includes(field)
}

function display(row: OpticDto, field: EditableField) {
  return String((field === 'factory' ? row.factory?.name : row[field]) ?? '')
}

// Renvoie le PATCH ne contenant que le champ modifié, ou la clé i18n de l'erreur de saisie.
function toPatch(row: OpticDto, field: EditableField, input: unknown): UpdateOpticDto | string {
  if (field === 'factory') {
    const id = (input as FactoryDto | null)?.id
    return id ? { factory: { id } } : 'optic.required'
  }
  if (isNumberField(field)) {
    if (!validOpticInteger(input as string)) return 'optic.invalidInteger'
    const value = Number(input)
    const range =
      field === 'minZoom' ? value <= row.maxZoom : field !== 'maxZoom' || value >= row.minZoom
    return range ? { [field]: value } : 'optic.invalidZoomRange'
  }
  const value = String(input ?? '').trim()
  if (field === 'opticUnit' || field === 'focalPlan')
    return (selectOptions.value[field] as string[]).includes(value)
      ? ({ [field]: value } as UpdateOpticDto)
      : 'optic.required'
  return value ? { [field]: value } : 'optic.required'
}

async function onSave(row: OpticDto, field: EditableField, input: unknown) {
  if (!isAdmin.value || update.isPending.value || remove.isPending.value) return
  const optic = toPatch(row, field, input)
  if (typeof optic === 'string') {
    $q.notify({ type: 'negative', message: t(optic) })
    return
  }
  try {
    await update.mutateAsync({ id: row.id, optic })
    $q.notify({ type: 'positive', message: t('optic.updateSuccess') })
  } catch (error) {
    const duplicate = isAxiosError(error) && error.response?.data?.message === 'error.optic.exist'
    $q.notify({
      type: 'negative',
      message: t(duplicate ? 'optic.duplicate' : 'optic.updateError'),
    })
  }
}

async function onRemove() {
  const optic = selected.value[0]
  if (!isAdmin.value || !optic || remove.isPending.value || update.isPending.value) return
  try {
    await remove.mutateAsync(optic.id)
    selected.value = []
    $q.notify({ type: 'positive', message: t('optic.removeSuccess') })
  } catch (error) {
    const inUse = isAxiosError(error) && error.response?.data?.message === 'error.optic.inUse'
    $q.notify({
      type: 'negative',
      message: t(inUse ? 'optic.inUse' : 'optic.removeError'),
    })
  }
}

const columns: QTableColumn[] = [
  { name: 'expand', label: '', field: 'id', align: 'left' },
  {
    name: 'factory',
    label: t('optic.factory'),
    align: 'center',
    field: (row: OpticDto) => row.factory?.name ?? '',
  },
  { name: 'name', label: t('optic.name'), align: 'center', field: 'name' },
  { name: 'zoomLens', label: t('optic.zoomLens'), align: 'center', field: opticZoomLens },
]
</script>
