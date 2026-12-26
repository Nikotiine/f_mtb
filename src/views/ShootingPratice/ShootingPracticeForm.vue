<template>
  <q-card>
    <q-card-section>
      <h2 class="text-h6 text-primary">{{ t('practice.formTitle') }}</h2>
    </q-card-section>

    <q-card-section>
      <q-form ref="formRef" class="q-gutter-md" @submit.prevent="onSubmit" @reset="onReset">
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

        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-6">
            <q-input
              v-model.number="form.elevationCorrection"
              type="number"
              step="1"
              :label="t('practice.formLabels.elevationCorrection')"
              outlined
              :rules="[positiveNumberRule]"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model.number="form.driftCorrection"
              type="number"
              step="1"
              :label="t('practice.formLabels.driftCorrection')"
              outlined
              :rules="[positiveNumberRule]"
            />
          </div>
        </div>

        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-3">
            <q-input
              v-model.number="form.spread"
              type="number"
              step="1"
              :label="t('practice.spread')"
              outlined
              :rules="[positiveNumberRule]"
            />
          </div>
          <div class="col-12 col-md-3">
            <q-input
              v-model.number="form.standardDeviation"
              type="number"
              step="1"
              :label="t('practice.standardDeviation')"
              outlined
              :rules="[positiveNumberRule]"
            />
          </div>
          <div class="col-12 col-md-3">
            <q-input
              v-model.number="form.minAmmoSpeed"
              type="number"
              step="1"
              :label="t('practice.minAmmoSpeed')"
              outlined
              :rules="[positiveNumberRule]"
            />
          </div>
          <div class="col-12 col-md-3">
            <q-input
              v-model.number="form.maxAmmoSpeed"
              type="number"
              step="1"
              :label="t('practice.maxAmmoSpeed')"
              outlined
              :rules="[positiveNumberRule]"
            />
          </div>
        </div>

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
        <div class="row justify-end q-gutter-sm">
          <q-btn label="Réinitialiser" type="reset" flat color="grey-7" />
          <q-btn label="Enregistrer" type="submit" color="primary" :disable="isPending" />
        </div>
      </q-form>
    </q-card-section>
  </q-card>
  <q-dialog v-model="stockDialog" persistent :aria-label="t('practice.stockDialog')">
    <q-card style="width: 500px; max-width: calc(100vw - 48px)">
      <q-card-section>
        <h2 class="text-h6">{{ t('practice.stockDialog') }}</h2>
        <p>{{ t('practice.stockAvailable', { count: stockAvailable }) }}</p>
        <q-input
          v-model.number="stockBoxes"
          type="number"
          min="0"
          step="1"
          :label="t('practice.stockBoxesOpened')"
        />
        <q-input
          v-model.number="stockLoose"
          type="number"
          min="0"
          step="1"
          :label="t('practice.stockLooseUsed')"
        />
        <p>{{ t('practice.stockUsed', { count: stockTotal }) }}</p>
        <p>{{ t('practice.stockBoxRemainder') }}</p>
      </q-card-section>
      <q-card-actions align="right">
        <q-btn flat :label="t('cancel')" v-close-popup :disable="isPending" />
        <q-btn :label="t('confirm')" color="primary" :disable="isPending" @click="confirmStock" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
<script setup lang="ts">
import type { AmmunitionDto, AmmunitionFilter, ShootingPracticeCreateDto } from '@/api/Api.ts'
import { useQuasar, type QForm } from 'quasar'
import { computed, reactive, ref, watch } from 'vue'
import { useAmmunitionsQuery } from '@/composables/useAmmunition.ts'
import { useCreateShootingPracticeMutation } from '@/composables/useShootingPractice.ts'
import { useI18n } from 'vue-i18n'
import { getWindDirectionOptions } from '@/services/shootingPractice.service.ts'
import { ammunitionLabel } from '@/utils/ammunition.utils.ts'
import { useStocks } from '@/composables/useStock.ts'
const { t } = useI18n()
const $q = useQuasar()
const props = defineProps<{
  weaponId: number
  caliberId: number
  userSetupId: number
  userSubId: string
}>()
const emit = defineEmits<{
  (e: 'onSubmitSuccess', val: boolean): boolean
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
const { data: stocks } = useStocks()

const rangeOptions: string[] = ['STG Grenoble', 'TOV 200M', 'TOV Vienne', 'USA Aubenas', 'Macaire']

const windDirectionOptions: string[] = getWindDirectionOptions()

const formRef = ref<QForm | null>(null)

const getNowDateTimeLocal = () => new Date().toISOString().slice(0, 16)

const { mutate, isPending } = useCreateShootingPracticeMutation()
const stockDialog = ref(false)
const stockBoxes = ref(0)
const stockLoose = ref(0)
const pendingPayload = ref<ShootingPracticeCreateDto | null>(null)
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
}

const form = reactive<ShootingPracticeFormState>({
  shootingAt: getNowDateTimeLocal(),
  distance: 100,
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
})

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

const onSubmit = async () => {
  const isValid = await formRef.value?.validate()
  if (!isValid || !form.ammunition || !form.range || !props.userSetupId) return

  const payload: ShootingPracticeCreateDto = {
    shootingAt: form.shootingAt,
    distance: Number(form.distance ?? 0),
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
  }

  if (onlyInStock.value) {
    if (!selectedStock.value || selectedStock.value.boxPackaging < 1) {
      $q.notify({ type: 'negative', message: t('practice.stockInvalid') })
      return
    }
    pendingPayload.value = payload
    stockBoxes.value = 0
    stockLoose.value = 0
    stockDialog.value = true
    return
  }
  submit(payload)
}

function confirmStock() {
  const stock = selectedStock.value
  const payload = pendingPayload.value
  if (
    !stock ||
    !payload ||
    !Number.isInteger(stockBoxes.value) ||
    stockBoxes.value < 0 ||
    stockBoxes.value > stock.boxQuantity ||
    !Number.isInteger(stockLoose.value) ||
    stockLoose.value < 0 ||
    stockLoose.value > payload.numberOfShots ||
    (stockBoxes.value > 0 && stockLoose.value === payload.numberOfShots) ||
    stockTotal.value < payload.numberOfShots ||
    stockTotal.value > stockAvailable.value
  ) {
    $q.notify({ type: 'negative', message: t('practice.stockInvalid') })
    return
  }
  submit({
    ...payload,
    stockId: stock.id,
    stockBoxes: stockBoxes.value,
    stockLoose: stockLoose.value,
  })
}

function submit(payload: ShootingPracticeCreateDto) {
  mutate(payload, {
    onSuccess: () => {
      stockDialog.value = false
      emit('onSubmitSuccess', true)
      onReset()
    },
    onError: () => $q.notify({ type: 'negative', message: t('practice.createError') }),
  })
}

const onReset = () => {
  form.shootingAt = getNowDateTimeLocal()
  form.distance = 100
  form.range = '100m'
  form.temperature = null
  form.humidity = null
  form.windSpeed = null
  form.windDirection = 'N'
  form.pressure = null
  form.numberOfShots = null
  form.ammunition = null
  form.notes = ''
}
watch([onlyInStock, () => props.caliberId], () => {
  form.ammunition = null
})
</script>

<style scoped>
@media (min-width: 600px) {
  .q-dialog__inner--minimized > div {
    max-width: 720px;
  }
}
</style>
