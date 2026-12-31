<template>
  <div class="q-pa-md">
    <route-breadcrumbs />
    <div>
      <q-table
        :title="t('stock.tableTitle')"
        :rows="rows"
        :columns="columns"
        row-key="id"
        :rows-per-page-label="t('rows-per-page-label')"
        :loading="isLoading"
        selection="single"
        v-model:selected="selected"
        v-model:pagination="pagination"
        v-model:expanded="expanded"
      >
        <template #top-left>
          <h1 class="text-h6">{{ t('stock.tableTitle') }}</h1>
        </template>
        <template #top-right>
          <q-select
            :model-value="caliberFilter"
            :options="caliberOptions"
            :label="t('stock.tableCaliber')"
            class="q-mr-sm caliber-filter"
            dense
            outlined
            clearable
            @update:model-value="onFilter"
          />
          <q-btn
            :label="t('remove')"
            @click="removeRawDialog = true"
            color="negative"
            v-if="selected.length > 0"
            class="mr-1r"
            :disable="isDeleting"
          />
          <q-btn :label="t('add')" @click="addRawDialog = true" color="primary" />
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
                :aria-label="t('stock.sortBy', { column: col.label })"
              />
              <template v-else>{{ col.label }}</template>
            </q-th>
            <q-th auto-width
              ><span class="sr-only">{{ t('select') }}</span></q-th
            >
          </q-tr>
        </template>
        <template #body="props">
          <q-tr :key="`row-${props.row.id}`" :props="props">
            <q-td auto-width>
              <q-btn
                size="sm"
                round
                dense
                color="primary"
                :icon="props.expand ? 'remove' : 'add'"
                :aria-expanded="props.expand"
                :aria-label="
                  t(props.expand ? 'hideDetails' : 'showDetails', {
                    name: normalizedAmmunitionField(props.row),
                  })
                "
                @click="props.expand = !props.expand"
              />
            </q-td>
            <q-td col-name="ammunition.name" :props="props">{{
              normalizedAmmunitionField(props.row)
            }}</q-td>
            <q-td col-name="ammunition.caliber.name" :props="props">{{
              props.row.ammunition?.caliber?.name ?? ''
            }}</q-td>
            <q-td col-name="boxQuantity" :props="props">
              <q-btn
                flat
                no-caps
                :label="String(props.row.boxQuantity)"
                :aria-label="`${props.row.boxQuantity} - ${t('stock.updateBoxQuantity')}`"
              />
              <q-popup-edit
                v-model="props.row.boxQuantity"
                :title="t('stock.updateBoxQuantity')"
                buttons
                :label-cancel="t('cancel')"
                :label-set="t('validate')"
                #default="scope"
                @save="(val) => onUpdateBoxQuantity(val, props.row)"
              >
                <q-input
                  type="number"
                  v-model.number="scope.value"
                  dense
                  autofocus
                  :aria-label="t('stock.boxQuantity')"
                />
              </q-popup-edit>
            </q-td>

            <q-td col-name="boxPackaging" :props="props">
              <q-btn
                flat
                no-caps
                :label="String(props.row.boxPackaging)"
                :aria-label="`${props.row.boxPackaging} - ${t('stock.updateBoxPackaging')}`"
              />
              <q-popup-edit
                v-model="props.row.boxPackaging"
                :title="t('stock.updateBoxPackaging')"
                buttons
                :label-cancel="t('cancel')"
                :label-set="t('validate')"
                @save="(val) => onUpdateBoxPackaging(val, props.row)"
                #default="scope"
              >
                <q-input
                  type="number"
                  v-model.number="scope.value"
                  dense
                  autofocus
                  :aria-label="t('stock.boxPackaging')"
                />
              </q-popup-edit>
            </q-td>
            <q-td col-name="quantityOutOfBox" :props="props">
              <q-btn
                flat
                no-caps
                :label="String(props.row.quantityOutOfBox)"
                :aria-label="`${props.row.quantityOutOfBox} - ${t('stock.updateQuantityOutOfBox')}`"
              />
              <q-popup-edit
                v-model="props.row.quantityOutOfBox"
                :title="t('stock.updateQuantityOutOfBox')"
                :label-cancel="t('cancel')"
                :label-set="t('validate')"
                buttons
                @save="(val) => onUpdateQuantityOutOfBox(val, props.row)"
                #default="scope"
              >
                <q-input
                  type="number"
                  v-model.number="scope.value"
                  dense
                  autofocus
                  :aria-label="t('stock.quantityOutOfBox')"
                />
              </q-popup-edit>
            </q-td>
            <q-td col-name="totalQuantity" :props="props">{{ totalField(props.row) }}</q-td>
            <q-td auto-width>
              <q-checkbox
                v-model="props.selected"
                :disable="isDeleting"
                :aria-label="t('stock.selectRow', { name: normalizedAmmunitionField(props.row) })"
              />
            </q-td>
          </q-tr>
          <q-tr v-if="props.expand" :key="`detail-${props.row.id}`" :props="props">
            <q-td colspan="100%">
              <StockPracticeTable :stock-id="props.row.id" />
            </q-td>
          </q-tr>
        </template>
      </q-table>
    </div>
    <div v-if="isSuccess" class="row q-col-gutter-md">
      <div v-for="widget in stockWidgets" :key="widget.title" class="col-12 col-sm-6 col-md-4">
        <StockAmmoWidget
          :title="widget.title"
          :total="widget.total"
          :top1="widget.top1"
          :top2="widget.top2"
          :top3="widget.top3"
          :expanded-text="widget.expandedText"
        />
      </div>
    </div>
  </div>
  <q-dialog v-model="addRawDialog" persistent :aria-label="t('stock.addTitle')">
    <q-card style="width: 700px; max-width: calc(100vw - 48px)">
      <q-card-section class="row items-center q-pb-none">
        <q-space />
        <q-btn icon="close" flat round dense :aria-label="t('close')" v-close-popup />
      </q-card-section>

      <q-card-section>
        <stock-form-view @on-submit-success="(val) => (addRawDialog = false)" />
      </q-card-section>
    </q-card>
  </q-dialog>
  <q-dialog v-model="removeRawDialog" persistent :aria-label="t('stock.removeDialog')">
    <remove-confirm-dialog message="stock.removeDialog" @on-confirm="onConfirmRemoveRaw" />
  </q-dialog>
</template>
<script setup lang="ts">
import RouteBreadcrumbs from '@/components/navigation/RouteBreadcrumbs.vue'
import {
  useDeleteStockMutation,
  useStocks,
  useUpdateStockMutation,
} from '@/composables/useStock.ts'

import { useQuasar, type QTableColumn } from 'quasar'
import { useI18n } from 'vue-i18n'
import { computed, ref, watch } from 'vue'
import StockFormView from '@/views/stock/StockFormView.vue'
import type { AmmunitionStockDto } from '@/api/Api.ts'
import StockAmmoWidget, { type StockAmmoWidgetProps } from '@/components/stock/StockAmmoWidget.vue'
import StockPracticeTable from '@/components/stock/StockPracticeTable.vue'
import RemoveConfirmDialog from '@/components/dialog/RemoveConfirmDialog.vue'
import { ammunitionLabel } from '@/utils/ammunition.utils.ts'

const { t } = useI18n()
const $q = useQuasar()
const addRawDialog = ref(false)
const removeRawDialog = ref(false)
const selected = ref<AmmunitionStockDto[]>([])
const { data, isLoading, isSuccess } = useStocks()
const { mutate: deleteStock, isPending: isDeleting } = useDeleteStockMutation()

const props = defineProps<{ stock?: string; caliber?: string }>()
const pagination = ref({
  sortBy: null as string | null,
  descending: false,
  page: 1,
  rowsPerPage: 5,
})
const ariaSort = (column: string) => {
  if (pagination.value.sortBy !== column) return 'none'
  return pagination.value.descending ? 'descending' : 'ascending'
}
const expanded = ref<number[]>([])

const caliberFilter = ref<string | null>(null)
const caliberName = (row: AmmunitionStockDto) => row.ammunition?.caliber?.name ?? ''
const compareCaliber = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true })
const caliberOptions = computed(() =>
  [...new Set((data.value ?? []).map(caliberName))].filter(Boolean).sort(compareCaliber),
)
const rows = computed(() =>
  (data.value ?? []).filter(
    (row) => !caliberFilter.value || caliberName(row) === caliberFilter.value,
  ),
)
const onFilter = (value: string | null) => {
  caliberFilter.value = value
  pagination.value.page = 1
  // une ligne masquée par le filtre ne doit pas rester sélectionnée pour suppression
  selected.value = []
}
// le dernier stock d'un calibre supprimé ne doit pas laisser un tableau vide
watch(caliberOptions, (options) => {
  if (caliberFilter.value && !options.includes(caliberFilter.value)) caliberFilter.value = null
})
watch(
  [() => props.caliber, caliberOptions],
  ([caliber, options]) => {
    if (!props.stock && caliber && options.includes(caliber)) onFilter(caliber)
  },
  { immediate: true },
)
// déplie le stock d'origine au retour par le fil d'Ariane, une seule fois
let stockOpened = false
watch(
  data,
  (stocks) => {
    const index = stocks?.findIndex((row) => row.id === Number(props.stock)) ?? -1
    if (stockOpened || index < 0) return
    stockOpened = true
    // la page calculée suppose la liste complète, dans son ordre d'origine
    caliberFilter.value = null
    pagination.value.sortBy = null
    pagination.value.page = Math.floor(index / pagination.value.rowsPerPage) + 1
    expanded.value = [Number(props.stock)]
  },
  { immediate: true },
)
const normalizedAmmunitionField = (row: AmmunitionStockDto) => {
  return ammunitionLabel(row.ammunition)
}
const totalField = (row: AmmunitionStockDto) => {
  return row.boxQuantity * row.boxPackaging + row.quantityOutOfBox
}

const onUpdateBoxQuantity = (newQuantity: number, row: AmmunitionStockDto) => {
  const updatedPayload: AmmunitionStockDto = {
    ...row,
    boxQuantity: newQuantity,
  }
  onSaveEdit(updatedPayload)
}
const onUpdateBoxPackaging = (newQuantity: number, row: AmmunitionStockDto) => {
  const updatedPayload: AmmunitionStockDto = {
    ...row,
    boxPackaging: newQuantity,
  }
  onSaveEdit(updatedPayload)
}
const onUpdateQuantityOutOfBox = (newQuantity: number, row: AmmunitionStockDto) => {
  const updatedPayload: AmmunitionStockDto = {
    ...row,
    quantityOutOfBox: newQuantity,
  }
  onSaveEdit(updatedPayload)
}
const onSaveEdit = (row: AmmunitionStockDto) => {
  mutate(
    { id: row.id, stock: row },
    {
      onError: () => $q.notify({ type: 'negative', message: t('stock.updateError') }),
    },
  )
}
const onConfirmRemoveRaw = () => {
  const stock = selected.value[0]
  if (!stock || isDeleting.value) return

  deleteStock(stock.id, {
    onSuccess: () => {
      selected.value = []
      $q.notify({ type: 'positive', message: t('stock.removeSuccess') })
    },
    onError: (error) => {
      const conflict =
        (error as { response?: { status?: number } } | undefined)?.response?.status === 409
      $q.notify({ type: 'negative', message: t(conflict ? 'stock.inUse' : 'stock.removeError') })
    },
  })
}

const { mutate } = useUpdateStockMutation()
const columns: QTableColumn[] = [
  { name: 'expand', label: '', field: 'expand' },
  {
    name: 'ammunition.name',
    label: t('stock.tableAmmunition'),
    align: 'center',
    headerClasses: 'text-primary',
    field: normalizedAmmunitionField,
  },
  {
    name: 'ammunition.caliber.name',
    label: t('stock.tableCaliber'),
    align: 'center',
    headerClasses: 'text-primary',
    field: caliberName,
    sortable: true,
    sort: compareCaliber,
  },
  {
    name: 'boxQuantity',
    sortable: true,
    align: 'center',
    headerClasses: 'text-primary',
    label: t('stock.tableBoxQuantity'),
    field: 'boxQuantity',
  },
  {
    name: 'boxPackaging',
    align: 'center',
    headerClasses: 'text-primary',
    label: t('stock.tableBoxPackaging'),
    field: 'boxPackaging',
  },
  {
    name: 'quantityOutOfBox',
    align: 'center',
    headerClasses: 'text-primary',
    label: t('stock.tableQuantityOutOfBox'),
    field: 'quantityOutOfBox',
  },
  {
    name: 'totalQuantity',
    sortable: true,
    align: 'center',
    headerClasses: 'text-primary',
    classes: 'text-red-9',
    label: t('stock.tableTotalQuantity'),
    field: (row) => row.boxQuantity * row.boxPackaging + row.quantityOutOfBox,
  },
]
function getStockTotal(stock: AmmunitionStockDto): number {
  const boxes = Number(stock.boxQuantity) || 0
  const packaging = Number(stock.boxPackaging) || 0
  const loose = Number(stock.quantityOutOfBox) || 0
  return boxes * packaging + loose
}

function formatAmmoLine(label: string, total: number): string {
  return `${label} : ${total}`
}
const stockWidgets = computed<StockAmmoWidgetProps[]>(() => {
  const stocks = data.value ?? []
  if (stocks.length === 0) return []

  // Regroupement par calibre : clé = id du calibre (ou nom en secours)
  const byCaliber = new Map<
    string,
    {
      title: string
      total: number
      byAmmo: Map<string, { label: string; total: number }>
    }
  >()

  for (const stock of stocks) {
    const caliber = stock.ammunition?.caliber
    const caliberTitle = caliber?.name ?? 'Sans calibre'
    const caliberKey = caliber?.id !== undefined ? String(caliber.id) : caliberTitle

    const lineTotal = getStockTotal(stock)
    const factoryName = stock.ammunition?.factory?.name ?? 'Manufacture inconnue'
    const ammoName = stock.ammunition?.name ?? 'Munition inconnue'
    const ammoLabel = stock.ammunition
      ? ammunitionLabel(stock.ammunition)
      : `${factoryName} - ${ammoName}`
    const ammoKey = stock.ammunition?.id !== undefined ? String(stock.ammunition.id) : ammoLabel

    let caliberGroup = byCaliber.get(caliberKey)
    if (!caliberGroup) {
      caliberGroup = {
        title: caliberTitle,
        total: 0,
        byAmmo: new Map(),
      }
      byCaliber.set(caliberKey, caliberGroup)
    }

    caliberGroup.total += lineTotal

    const existingAmmo = caliberGroup.byAmmo.get(ammoKey)
    if (existingAmmo) {
      existingAmmo.total += lineTotal
    } else {
      caliberGroup.byAmmo.set(ammoKey, {
        label: ammoLabel,
        total: lineTotal,
      })
    }
  }

  return Array.from(byCaliber.values())
    .sort((a, b) => b.total - a.total)
    .map((group) => {
      const rankedAmmo = Array.from(group.byAmmo.values()).sort((a, b) => b.total - a.total)

      const formattedLines = rankedAmmo.map((item) => formatAmmoLine(item.label, item.total))

      const top1 = formattedLines[0] ?? 'Aucune munition'
      const top2 = formattedLines[1] ?? '-'
      const top3 = formattedLines[2] ?? '-'
      const expandedText = formattedLines.slice(3).join('<br/>')

      return {
        title: group.title,
        total: group.total,
        top1,
        top2,
        top3,
        expandedText,
      }
    })
})
</script>

<style scoped>
.caliber-filter {
  min-width: 12rem;
}
</style>
