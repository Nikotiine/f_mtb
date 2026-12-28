<template>
  <div class="q-pa-md">
    <route-breadcrumbs />
    <q-table
      :title="t('weapon.tableTitle')"
      :rows="data ?? []"
      :columns="columns"
      row-key="id"
      :loading="isLoading"
      :selection="isAdmin ? 'single' : 'none'"
      v-model:selected="selected"
      :rows-per-page-options="[10, 20, 50]"
    >
      <template #top-left>
        <h1 class="text-h6">{{ t('weapon.tableTitle') }}</h1>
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
          <q-btn :label="t('add')" color="primary" @click="addDialog = true" />
        </template>
      </template>
      <template #header="props">
        <q-tr :props="props">
          <q-th v-for="col in props.cols" :key="col.name" :props="props">
            {{ col.name === 'expand' ? t('weapon.details') : col.label }}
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
                t(props.expand ? 'hideDetails' : 'showDetails', { name: rowLabel(props.row) })
              "
              @click="props.expand = !props.expand"
            />
            <template v-else>{{ col.value }}</template>
          </q-td>
          <q-td v-if="isAdmin" auto-width>
            <q-checkbox
              v-model="props.selected"
              :disable="remove.isPending.value"
              :aria-label="t('weapon.selectRow', { name: rowLabel(props.row) })"
            />
          </q-td>
        </q-tr>
        <q-tr v-show="props.expand" :props="props">
          <q-td colspan="100%">
            <div v-if="props.expand" class="row q-col-gutter-md">
              <div v-for="field in editableFields" :key="field" class="col-12 col-sm-6">
                <span class="text-primary">{{ t(`weapon.${field}`) }} : </span>
                <template v-if="isAdmin">
                  <q-btn
                    flat
                    no-caps
                    :label="String(props.row[field])"
                    :aria-label="`${t(`weapon.${field}`)} : ${props.row[field]}`"
                    :disable="update.isPending.value || remove.isPending.value"
                  />
                  <q-popup-edit
                    :model-value="props.row[field]"
                    :title="t(`weapon.${field}`)"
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
                      :type="field === 'barrelLength' ? 'number' : 'text'"
                      :min="field === 'barrelLength' ? 0.01 : undefined"
                      :step="field === 'barrelLength' ? 0.01 : undefined"
                      :aria-label="t(`weapon.${field}`)"
                    />
                  </q-popup-edit>
                </template>
                <template v-else>{{ props.row[field] }}</template>
              </div>
            </div>
          </q-td>
        </q-tr>
      </template>
    </q-table>
  </div>

  <q-dialog v-model="addDialog" persistent :aria-label="t('weapon.create')">
    <q-card style="width: 700px; max-width: calc(100vw - 48px)">
      <q-card-section class="row items-center q-pb-none">
        <q-space />
        <q-btn icon="close" flat round dense :aria-label="t('close')" v-close-popup />
      </q-card-section>
      <q-card-section>
        <weapon-form-view v-if="addDialog && isAdmin" @success="addDialog = false" />
      </q-card-section>
    </q-card>
  </q-dialog>
  <q-dialog v-model="removeDialog" persistent :aria-label="t('weapon.removeDialog')">
    <remove-confirm-dialog message="weapon.removeDialog" @on-confirm="onRemove" />
  </q-dialog>
</template>

<script setup lang="ts">
import RouteBreadcrumbs from '@/components/navigation/RouteBreadcrumbs.vue'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useKeycloak } from '@josempgon/vue-keycloak'
import { isAxiosError } from 'axios'
import { useQuasar, type QTableColumn } from 'quasar'
import type { WeaponDto, WeaponUpdateDto } from '@/api/Api.ts'
import { useWeaponMutations, useWeaponsQuery } from '@/composables/useWeapons.ts'
import { validWeaponLength } from '@/utils/weapon.utils.ts'
import RemoveConfirmDialog from '@/components/dialog/RemoveConfirmDialog.vue'
import WeaponFormView from './WeaponFormView.vue'

const { t } = useI18n()
const $q = useQuasar()
const { isAuthenticated, roles } = useKeycloak()
const isAdmin = computed(() => isAuthenticated.value && roles.value.includes('MTB_ADMIN'))
const { data, isLoading } = useWeaponsQuery()
const { update, remove } = useWeaponMutations()
const selected = ref<WeaponDto[]>([])
const addDialog = ref(false)
const removeDialog = ref(false)
const editableFields = ['barrelLength', 'strips'] as const
type EditableField = (typeof editableFields)[number]

watch(isAdmin, (admin) => {
  if (!admin) {
    selected.value = []
    addDialog.value = false
    removeDialog.value = false
  }
})

const rowLabel = (weapon: WeaponDto) =>
  `${weapon.factory.name} - ${weapon.name} - ${weapon.caliber.name} - ${weapon.barrelLength}″`

async function onSave(id: number, field: EditableField, input: string | number) {
  if (!isAdmin.value || update.isPending.value || remove.isPending.value) return
  const value = String(input).trim()
  if ((field === 'barrelLength' && !validWeaponLength(value)) || (field === 'strips' && !value)) {
    $q.notify({
      type: 'negative',
      message: t(field === 'barrelLength' ? 'weapon.invalidLength' : 'weapon.required'),
    })
    return
  }
  const weapon: WeaponUpdateDto =
    field === 'barrelLength' ? { barrelLength: Number(value) } : { strips: value }
  try {
    await update.mutateAsync({ id, weapon })
    $q.notify({ type: 'positive', message: t('weapon.updateSuccess') })
  } catch (error) {
    const duplicate = isAxiosError(error) && error.response?.data?.message === 'error.weapon.exist'
    $q.notify({
      type: 'negative',
      message: t(duplicate ? 'weapon.duplicate' : 'weapon.updateError'),
    })
  }
}

async function onRemove() {
  const weapon = selected.value[0]
  if (!isAdmin.value || !weapon || remove.isPending.value || update.isPending.value) return
  try {
    await remove.mutateAsync(weapon.id)
    selected.value = []
    $q.notify({ type: 'positive', message: t('weapon.removeSuccess') })
  } catch (error) {
    const inUse = isAxiosError(error) && error.response?.data?.message === 'error.weapon.inUse'
    $q.notify({ type: 'negative', message: t(inUse ? 'weapon.inUse' : 'weapon.removeError') })
  }
}

const columns: QTableColumn[] = [
  { name: 'expand', label: '', field: 'id', align: 'left' },
  {
    name: 'factory',
    label: t('ammunition.factory'),
    align: 'center',
    field: (row: WeaponDto) => row.factory?.name ?? '',
  },
  { name: 'name', label: t('ammunition.name'), align: 'center', field: 'name' },
  {
    name: 'caliber',
    label: t('ammunition.caliber'),
    align: 'center',
    field: (row: WeaponDto) => row.caliber?.name ?? '',
  },
]
</script>
