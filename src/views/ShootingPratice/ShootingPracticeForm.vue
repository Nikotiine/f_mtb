<template>
  <q-card>
    <q-card-section class="row items-center">
      <h2 class="text-h6 text-primary">{{ t('practice.formTitle') }}</h2>
      <q-space />
      <q-btn
        icon="close"
        flat
        round
        dense
        :aria-label="t('close')"
        :disable="isBusy"
        @click="requestClose"
      />
    </q-card-section>

    <q-card-section>
      <q-form
        ref="formRef"
        class="q-gutter-md"
        :inert="submitting || isPending ? '' : undefined"
        @submit.prevent="onSubmit"
        @reset="onReset"
      >
        <div class="row items-center q-gutter-sm">
          <xero-import-button :disabled="isBusy" @imported="onImport" />
          <span v-if="importedShots.length" aria-live="polite">
            {{ t('practice.importedShots', { count: importedShots.length }) }}
          </span>
        </div>

        <fieldset class="practice-fields">
          <legend>{{ t('practice.ammunitionSection') }}</legend>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-select
                v-model="form.ammunition"
                :options="ammunitions"
                :option-label="ammunitionLabel"
                :label="t('practice.formLabels.ammunition')"
                outlined
                clearable
                :rules="[requiredRule]"
                :loading="isLoading"
              />
            </div>
            <div class="col-12 col-md-6">
              <q-toggle
                v-model="onlyInStock"
                checked-icon="inventory_2"
                unchecked-icon="public"
                :label="
                  t(
                    onlyInStock
                      ? 'practice.formLabels.onlyInStock'
                      : 'practice.formLabels.allAmmunition',
                  )
                "
                color="primary"
              />
            </div>
          </div>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-input
                v-model.number="form.numberOfShots"
                type="number"
                :label="t('practice.formLabels.numberOfShots')"
                outlined
                :rules="[shotsRule]"
              />
            </div>
          </div>
          <template v-if="onlyInStock">
            <p v-if="stocksLoading">{{ t('practice.stockLoading') }}</p>
            <p v-else-if="stocksError" class="text-negative">{{ t('practice.stockLoadError') }}</p>
            <p v-else-if="!selectedStock">{{ t('practice.stockSelectAmmunition') }}</p>
            <p v-else>
              {{
                t('practice.stockCurrent', {
                  boxes: selectedStock.boxQuantity,
                  packaging: selectedStock.boxPackaging,
                  loose: selectedStock.quantityOutOfBox,
                  total: stockAvailable,
                })
              }}
            </p>
            <div class="row q-col-gutter-md">
              <div class="col-12 col-md-6">
                <q-input
                  v-model.number="stockBoxes"
                  type="number"
                  min="0"
                  step="1"
                  :disable="!selectedStock || stocksLoading || stocksError || isBusy"
                  :label="t('practice.stockBoxesOpened')"
                />
              </div>
              <div class="col-12 col-md-6">
                <q-input
                  v-model.number="stockLoose"
                  type="number"
                  min="0"
                  step="1"
                  :disable="!selectedStock || stocksLoading || stocksError || isBusy"
                  :label="t('practice.stockLooseUsed')"
                />
              </div>
            </div>
            <template v-if="selectedStock && !stocksLoading && !stocksError">
              <p>{{ t('practice.stockUsed', { count: stockTotal }) }}</p>
              <p>{{ t('practice.stockBoxRemainder') }}</p>
              <p v-if="stockForecast" aria-live="polite">
                {{ t('practice.stockForecast', stockForecast) }}
              </p>
              <p v-else>{{ t('practice.stockForecastUnavailable') }}</p>
            </template>
          </template>
        </fieldset>

        <fieldset class="practice-fields">
          <legend>{{ t('practice.sessionSection') }}</legend>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-input
                v-model="form.shootingAt"
                type="datetime-local"
                :label="t('practice.formLabels.shootingAt')"
                outlined
                stack-label
                :rules="[requiredRule]"
              />
            </div>
          </div>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-select
                v-model="form.range"
                :options="rangeOptions"
                :label="t('practice.formLabels.range')"
                outlined
                :rules="[requiredRule]"
              />
            </div>
            <div class="col-12 col-md-6">
              <q-input
                v-model.number="form.distance"
                type="number"
                :label="t('practice.formLabels.distance')"
                outlined
                step="1"
                :rules="[positiveNumberRule]"
              />
            </div>
          </div>
        </fieldset>

        <fieldset class="practice-fields">
          <legend>{{ t('practice.weatherSection') }}</legend>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-4">
              <q-input
                v-model.number="form.temperature"
                type="number"
                step="0.01"
                :label="t('practice.formLabels.temperature')"
                outlined
                :rules="[decimalRule]"
              />
            </div>

            <div class="col-12 col-md-4">
              <q-input
                v-model.number="form.humidity"
                type="number"
                step="1"
                :label="t('practice.formLabels.humidity')"
                outlined
                :rules="[integerRule]"
              />
            </div>
            <div class="col-12 col-md-4">
              <q-input
                v-model.number="form.pressure"
                type="number"
                step="0.01"
                :label="t('practice.formLabels.pressure')"
                outlined
                :rules="[decimalRule]"
              />
            </div>
          </div>
        </fieldset>

        <fieldset class="practice-fields">
          <legend>{{ t('practice.windSection') }}</legend>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-select
                v-model="form.windDirection"
                :options="windDirectionOptions"
                :label="t('practice.windDirection')"
                outlined
                :rules="[requiredRule]"
              />
            </div>
            <div class="col-12 col-md-6">
              <q-input
                v-model.number="form.windSpeed"
                type="number"
                step="0.01"
                :label="t('practice.windSpeed')"
                outlined
                :rules="[positiveNumberRule, decimalRule]"
              />
            </div>
          </div>
        </fieldset>

        <fieldset class="practice-fields">
          <legend>{{ t('practice.correctionsSection') }}</legend>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-4">
              <q-input
                v-model.number="form.elevationCorrection"
                type="number"
                step="1"
                :label="t('practice.formLabels.elevationCorrection')"
                outlined
                :hint="t('practice.elevationCorrectionHint')"
                :rules="[integerRule]"
              />
            </div>
            <div class="col-12 col-md-4">
              <q-input
                v-model.number="form.driftCorrection"
                type="number"
                step="1"
                :label="t('practice.formLabels.driftCorrection')"
                outlined
                :hint="t('practice.driftCorrectionHint')"
                :rules="[integerRule]"
              />
            </div>
            <div class="col-12 col-md-4">
              <q-input
                v-model.number="form.zeroingDistance"
                type="number"
                min="1"
                step="1"
                :label="t('setup.zeroingDistance')"
                outlined
                :rules="[zeroingDistanceRule]"
              />
            </div>
          </div>
        </fieldset>

        <fieldset class="practice-fields">
          <legend>{{ t('practice.resultsSection') }}</legend>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-4">
              <q-input
                v-model.number="form.spread"
                type="number"
                step="0.01"
                :label="t('practice.spread')"
                outlined
                :rules="[positiveNumberRule, decimalRule]"
              />
            </div>
            <div class="col-12 col-md-4">
              <q-input
                v-model.number="form.standardDeviation"
                type="number"
                step="0.01"
                :label="t('practice.standardDeviation')"
                outlined
                :rules="[positiveNumberRule, decimalRule]"
              />
            </div>
            <div class="col-12 col-md-4">
              <q-input
                v-model.number="form.minAmmoSpeed"
                type="number"
                step="0.01"
                :label="t('practice.minAmmoSpeed')"
                outlined
                :rules="[positiveNumberRule, decimalRule]"
              />
            </div>
            <div class="col-12 col-md-4">
              <q-input
                v-model.number="form.maxAmmoSpeed"
                type="number"
                step="0.01"
                :label="t('practice.maxAmmoSpeed')"
                outlined
                :rules="[positiveNumberRule, decimalRule]"
              />
            </div>
            <div class="col-12 col-md-4">
              <q-input
                v-model.number="form.averageSpeed"
                type="number"
                step="0.01"
                :label="t('practice.averageSpeed')"
                outlined
                :rules="[positiveNumberRule, decimalRule]"
              />
            </div>
          </div>
        </fieldset>

        <fieldset class="practice-fields">
          <legend>{{ t('practice.notesSection') }}</legend>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-12">
              <q-input
                v-model="form.notes"
                type="textarea"
                :label="t('practice.notes')"
                outlined
                autogrow
              />
            </div>
          </div>
        </fieldset>
        <div class="row justify-end q-gutter-sm">
          <q-btn label="Réinitialiser" type="reset" flat color="grey-7" :disable="isBusy" />
          <q-btn label="Enregistrer" type="submit" color="primary" :disable="isBusy" />
        </div>
      </q-form>
    </q-card-section>
  </q-card>
  <q-dialog v-model="discardDialog" persistent :aria-label="t('practice.discardQuestion')">
    <q-card>
      <q-card-section>{{ t('practice.discardQuestion') }}</q-card-section>
      <q-card-actions align="right">
        <q-btn flat :label="t('cancel')" @click="finishDiscard(false)" />
        <q-btn color="negative" :label="t('practice.discard')" @click="finishDiscard(true)" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
<script setup lang="ts">
import type {
  AmmunitionDto,
  AmmunitionFilter,
  ShootingPracticeCreateDto,
  ShootingShotDto,
} from '@/api/Api.ts'
import XeroImportButton from '@/components/userSetup/XeroImportButton.vue'
import type { XeroSession } from '@/utils/xeroCsv.utils.ts'
import { useQuasar, type QForm } from 'quasar'
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useAmmunitionsQuery } from '@/composables/useAmmunition.ts'
import { useCreateShootingPracticeMutation } from '@/composables/useShootingPractice.ts'
import { useI18n } from 'vue-i18n'
import { getWindDirectionOptions } from '@/services/shootingPractice.service.ts'
import { ammunitionLabel } from '@/utils/ammunition.utils.ts'
import { useStocks } from '@/composables/useStock.ts'
const { t } = useI18n()
const $q = useQuasar()
const props = withDefaults(
  defineProps<{
    weaponId: number
    caliberId: number
    userSetupId: number
    userSubId: string
    zeroingDistance?: number
  }>(),
  { zeroingDistance: 50 },
)
const emit = defineEmits<{
  (e: 'onSubmitSuccess', val: boolean): boolean
  (e: 'close'): void
}>()
// true = uniquement les munitions en stock de l'utilisateur
// false = toutes les munitions (userSubId = undefined côté filtre)
const onlyInStock = ref<boolean>(true)

const filters = computed<AmmunitionFilter>(() => ({
  caliberId: props.caliberId,
  factoryId: undefined,
  name: '',
  limit: 20,
  offset: 0,
  userSubId: onlyInStock.value ? props.userSubId : undefined,
}))
// À alimenter de votre côté (ex. via defineModel / props / query)
const { data: ammunitions, isLoading } = useAmmunitionsQuery(filters)
const { data: stocks, isLoading: stocksLoading, isError: stocksError } = useStocks()

const rangeOptions: string[] = ['STG Grenoble', 'TOV 200M', 'TOV Vienne', 'USA Aubenas', 'Macaire']

const windDirectionOptions: string[] = getWindDirectionOptions()

const formRef = ref<QForm | null>(null)

const getNowDateTimeLocal = () => new Date().toISOString().slice(0, 16)

const { mutate, isPending } = useCreateShootingPracticeMutation()
const discardDialog = ref(false)
const validating = ref(false)
const submitting = ref(false)
const isBusy = computed(() => isPending.value || validating.value || submitting.value)
const stockBoxes = ref(0)
const stockLoose = ref(0)
const selectedStock = computed(() =>
  stocks.value?.find((stock) => stock.ammunition.id === form.ammunition?.id),
)
const stockAvailable = computed(() =>
  selectedStock.value
    ? selectedStock.value.boxQuantity * selectedStock.value.boxPackaging +
      selectedStock.value.quantityOutOfBox
    : 0,
)
const stockTotal = computed(
  () => stockBoxes.value * (selectedStock.value?.boxPackaging ?? 0) + stockLoose.value,
)
interface ShootingPracticeFormState {
  shootingAt: string
  distance: number | null
  zeroingDistance: number | null
  range: string | null
  temperature: number | null
  humidity: number | null
  windSpeed: number | null
  windDirection: string
  pressure: number | null
  numberOfShots: number | null
  ammunition: AmmunitionDto | null
  notes: string
  elevationCorrection: number | null
  driftCorrection: number | null
  standardDeviation: number | null
  spread: number | null
  minAmmoSpeed: number | null
  maxAmmoSpeed: number | null
  averageSpeed: number | null
}

const form = reactive<ShootingPracticeFormState>({
  shootingAt: getNowDateTimeLocal(),
  distance: 100,
  zeroingDistance: props.zeroingDistance,
  range: 'STG Grenoble',
  temperature: 20,
  humidity: 60,
  windSpeed: 0,
  windDirection: 'N',
  pressure: 1000,
  numberOfShots: null,
  ammunition: null,
  notes: '',
  elevationCorrection: 0,
  driftCorrection: 0,
  standardDeviation: 0,
  spread: 0,
  minAmmoSpeed: 0,
  maxAmmoSpeed: 0,
  averageSpeed: 0,
})
const importedShots = ref<ShootingShotDto[]>([])
function onImport({ shots, shootingAt, ...speeds }: XeroSession) {
  Object.assign(form, speeds, { numberOfShots: shots.length })
  if (shootingAt) form.shootingAt = shootingAt
  importedShots.value = shots
  const note = t('practice.importNote')
  if (!form.notes.includes(note)) form.notes = form.notes ? `${note}\n${form.notes}` : note
}
const snapshot = () =>
  JSON.stringify({
    form,
    importedShots: importedShots.value,
    onlyInStock: onlyInStock.value,
    stockBoxes: stockBoxes.value,
    stockLoose: stockLoose.value,
  })
const initialForm = snapshot()
const isDirty = computed(() => snapshot() !== initialForm)

const stockForecast = computed(() => {
  const stock = selectedStock.value
  const shots = form.numberOfShots
  if (
    !onlyInStock.value ||
    stocksLoading.value ||
    stocksError.value ||
    !stock ||
    !Number.isInteger(stock.boxPackaging) ||
    stock.boxPackaging < 1 ||
    !Number.isInteger(stock.boxQuantity) ||
    stock.boxQuantity < 0 ||
    !Number.isInteger(stock.quantityOutOfBox) ||
    stock.quantityOutOfBox < 0 ||
    typeof shots !== 'number' ||
    !Number.isInteger(shots) ||
    shots < 1 ||
    shots > 2147483647 ||
    !Number.isInteger(stockBoxes.value) ||
    stockBoxes.value < 0 ||
    stockBoxes.value > stock.boxQuantity ||
    !Number.isInteger(stockLoose.value) ||
    stockLoose.value < 0 ||
    stockLoose.value > shots ||
    (stockBoxes.value > 0 && stockLoose.value === shots) ||
    stockTotal.value < shots ||
    stockTotal.value > stockAvailable.value
  )
    return null
  const remaining = stock.quantityOutOfBox + stockBoxes.value * stock.boxPackaging - shots
  const extraBoxes = Math.ceil(Math.max(0, -remaining) / stock.boxPackaging)
  const loose = remaining + extraBoxes * stock.boxPackaging
  if (stockBoxes.value + extraBoxes > stock.boxQuantity || loose > 2147483647) return null
  const boxes = stock.boxQuantity - stockBoxes.value - extraBoxes
  return { boxes, loose, total: boxes * stock.boxPackaging + loose }
})

let resolveDiscard: ((confirmed: boolean) => void) | undefined
let discardPromise: Promise<boolean> | undefined

function confirmDiscard(): Promise<boolean> {
  if (isBusy.value) return Promise.resolve(false)
  if (!isDirty.value) return Promise.resolve(true)
  if (!discardPromise) {
    discardDialog.value = true
    discardPromise = new Promise((resolve) => {
      resolveDiscard = resolve
    })
  }
  return discardPromise
}

function finishDiscard(confirmed: boolean) {
  discardDialog.value = false
  resolveDiscard?.(confirmed)
  resolveDiscard = undefined
  discardPromise = undefined
}

async function requestClose() {
  if (await confirmDiscard()) emit('close')
}

function beforeUnload(event: BeforeUnloadEvent) {
  event.preventDefault()
  event.returnValue = ''
}
watch(
  [isDirty, isBusy],
  ([dirty, busy]) => {
    if (dirty || busy) window.addEventListener('beforeunload', beforeUnload)
    else window.removeEventListener('beforeunload', beforeUnload)
  },
  { immediate: true, flush: 'sync' },
)
onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', beforeUnload)
  finishDiscard(false)
})
defineExpose({ confirmDiscard })

const requiredRule = (val: unknown) =>
  (val !== null && val !== undefined && val !== '') || 'Champ obligatoire'

const decimalRule = (val: number | null) =>
  (val !== null &&
    Number.isFinite(val) &&
    Math.abs(val) <= 99999999.99 &&
    /^-?\d+(?:\.\d{1,2})?$/.test(String(val))) ||
  t('practice.decimalRequired')

const integerRule = (val: number | null) =>
  (val !== null && Number.isInteger(val) && val >= -2147483648 && val <= 2147483647) ||
  t('practice.integerRequired')

const positiveNumberRule = (val: number | null) =>
  (val !== null && !Number.isNaN(Number(val)) && Number(val) >= 0) ||
  'Valeur numérique valide requise'

const shotsRule = (val: number | null) =>
  (val !== null && Number.isInteger(val) && val > 0 && val <= 2147483647) ||
  t('practice.shotsInvalid')

const zeroingDistanceRule = (val: number | null) =>
  (val !== null && Number.isInteger(val) && val > 0 && val <= 2147483647) ||
  t('setup.zeroingDistanceInvalid')

const onSubmit = async () => {
  if (isBusy.value) return
  validating.value = true
  try {
    const isValid = await formRef.value?.validate()
    if (!isValid || !form.ammunition || !form.range || !props.userSetupId) return

    const payload: ShootingPracticeCreateDto = {
      shootingAt: form.shootingAt,
      distance: Number(form.distance ?? 0),
      zeroingDistance: Number(form.zeroingDistance),
      range: form.range,
      temperature: Number(form.temperature ?? 0),
      humidity: Number(form.humidity ?? 0),
      windSpeed: Number(form.windSpeed ?? 0),
      windDirection: form.windDirection,
      pressure: Number(form.pressure ?? 0),
      numberOfShots: Number(form.numberOfShots ?? 0),
      ammunition: form.ammunition,
      userSetupId: props.userSetupId,
      notes: form.notes,
      elevationCorrection: Number(form.elevationCorrection ?? 0),
      driftCorrection: Number(form.driftCorrection ?? 0),
      standardDeviation: Number(form.standardDeviation ?? 0),
      spread: Number(form.spread ?? 0),
      minAmmoSpeed: Number(form.minAmmoSpeed ?? 0),
      maxAmmoSpeed: Number(form.maxAmmoSpeed ?? 0),
      averageSpeed: Number(form.averageSpeed ?? 0),
    }
    if (importedShots.value.length) payload.shots = importedShots.value

    if (onlyInStock.value) {
      if (!selectedStock.value || !stockForecast.value) {
        $q.notify({ type: 'negative', message: t('practice.stockInvalid') })
        return
      }
      Object.assign(payload, {
        stockId: selectedStock.value.id,
        stockBoxes: stockBoxes.value,
        stockLoose: stockLoose.value,
      })
    }
    submit(payload)
  } finally {
    validating.value = false
  }
}

function submit(payload: ShootingPracticeCreateDto) {
  submitting.value = true
  mutate(payload, {
    onSuccess: () => {
      submitting.value = false
      emit('onSubmitSuccess', true)
      onReset()
    },
    onError: () => {
      submitting.value = false
      $q.notify({ type: 'negative', message: t('practice.createError') })
    },
  })
}

const onReset = () => {
  form.shootingAt = getNowDateTimeLocal()
  form.distance = 100
  form.zeroingDistance = props.zeroingDistance
  form.range = '100m'
  form.temperature = null
  form.humidity = null
  form.windSpeed = null
  form.windDirection = 'N'
  form.pressure = null
  form.numberOfShots = null
  form.ammunition = null
  form.notes = ''
  form.standardDeviation = 0
  form.spread = 0
  form.minAmmoSpeed = 0
  form.maxAmmoSpeed = 0
  form.averageSpeed = 0
  importedShots.value = []
  stockBoxes.value = 0
  stockLoose.value = 0
}
watch([onlyInStock, () => props.caliberId], () => {
  form.ammunition = null
})
watch(
  [onlyInStock, () => props.caliberId, () => form.ammunition?.id],
  () => {
    stockBoxes.value = 0
    stockLoose.value = 0
  },
  { flush: 'sync' },
)
</script>

<style scoped>
.practice-fields {
  min-width: 0;
  border: 1px solid #ccc;
  border-radius: 4px;
  padding: 16px;
}
</style>
