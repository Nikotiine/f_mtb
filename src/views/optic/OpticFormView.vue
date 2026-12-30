<template>
  <q-card>
    <q-card-section class="row items-center">
      <h2 class="text-h6 text-primary">{{ t('optic.create') }}</h2>
      <q-space />
      <q-btn
        icon="close"
        flat
        round
        dense
        :aria-label="t('close')"
        :disable="create.isPending.value"
        @click="requestClose"
      />
    </q-card-section>

    <q-card-section>
      <q-banner v-if="isErrorFactories" class="text-negative" role="alert">
        {{ t('optic.loadError') }}
      </q-banner>
      <q-form
        ref="formRef"
        class="q-gutter-md"
        :inert="create.isPending.value ? '' : undefined"
        @submit.prevent="onSubmit"
        @reset="onReset"
      >
        <fieldset class="optic-fields">
          <legend>{{ t('optic.identitySection') }}</legend>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-input
                v-model="name"
                outlined
                :label="t('optic.name')"
                :rules="[requiredText]"
                aria-required="true"
              />
            </div>
            <div class="col-12 col-md-6">
              <q-select
                v-model="selectedFactory"
                outlined
                :label="t('optic.factory')"
                :options="factories ?? []"
                option-label="name"
                :loading="isLoadingFactories"
                :disable="isLoadingFactories || isErrorFactories"
                :rules="[(value: FactoryDto | null) => Boolean(value) || t('optic.required')]"
                aria-required="true"
              />
            </div>
          </div>
        </fieldset>

        <fieldset class="optic-fields">
          <legend>{{ t('optic.focalSection') }}</legend>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-select
                v-model="focalPlan"
                outlined
                :label="t('optic.focalPlan')"
                :options="Object.values(CreateOpticDtoFocalPlanEnum)"
                aria-required="true"
              />
            </div>
            <div class="col-12 col-md-6">
              <q-select
                v-model="opticUnit"
                outlined
                :label="t('optic.opticUnit')"
                :options="Object.values(CreateOpticDtoOpticUnitEnum)"
                aria-required="true"
              />
            </div>
          </div>
        </fieldset>

        <fieldset class="optic-fields">
          <legend>{{ t('optic.zoomSection') }}</legend>
          <div class="row q-col-gutter-md">
            <div v-for="field in zoomFields" :key="field" class="col-12 col-md-6">
              <q-input v-model="numbers[field]" v-bind="numberInput(field)" />
            </div>
          </div>
        </fieldset>

        <fieldset class="optic-fields">
          <legend>{{ t('optic.correctionsSection') }}</legend>
          <div class="row q-col-gutter-md">
            <div v-for="field in correctionFields" :key="field" class="col-12 col-md-4">
              <q-input v-model="numbers[field]" v-bind="numberInput(field)" />
            </div>
            <div class="col-12 col-md-4">
              <q-select
                v-model="clickValue"
                outlined
                :label="t('optic.clickValue')"
                :options="clickValues[opticUnit]"
                aria-required="true"
              />
            </div>
          </div>
        </fieldset>

        <fieldset class="optic-fields">
          <legend>{{ t('optic.diameterSection') }}</legend>
          <div class="row q-col-gutter-md">
            <div v-for="field in diameterFields" :key="field" class="col-12 col-md-6">
              <q-input v-model="numbers[field]" v-bind="numberInput(field)" />
            </div>
          </div>
        </fieldset>

        <div class="row justify-end q-gutter-sm">
          <q-btn
            :label="t('reset')"
            type="reset"
            color="grey-7"
            flat
            :disable="create.isPending.value"
          />
          <q-btn
            :label="t('confirm')"
            type="submit"
            color="primary"
            :loading="create.isPending.value"
          />
        </div>
      </q-form>
    </q-card-section>
  </q-card>
  <q-dialog v-model="discardDialog" persistent :aria-label="t('optic.discardQuestion')">
    <q-card>
      <q-card-section>{{ t('optic.discardQuestion') }}</q-card-section>
      <q-card-actions align="right">
        <q-btn flat :label="t('cancel')" @click="finishDiscard(false)" />
        <q-btn color="negative" :label="t('optic.discard')" @click="finishDiscard(true)" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { isAxiosError } from 'axios'
import { useQuasar, type QForm } from 'quasar'
import { useI18n } from 'vue-i18n'
import {
  CreateOpticDtoFocalPlanEnum,
  CreateOpticDtoOpticUnitEnum,
  type FactoryDto,
} from '@/api/Api.ts'
import { useFactory } from '@/composables/useFactory.ts'
import { useCreateOpticMutation } from '@/composables/useOptics.ts'
import { opticNumberFields, validOpticInteger, type OpticNumberField } from '@/utils/optic.utils.ts'

const emit = defineEmits<{ onSubmitSuccess: [value: boolean]; close: [] }>()
const { t } = useI18n()
const $q = useQuasar()
const formRef = ref<QForm | null>(null)
const { data: factories, isLoading: isLoadingFactories, isError: isErrorFactories } = useFactory()
const create = useCreateOpticMutation()
const defaultNumbers = (): Record<OpticNumberField, string | number> => ({
  minZoom: 0,
  maxZoom: 0,
  bodyDiameter: 0,
  lensDiameter: 0,
  maxElevation: 0,
  maxDrift: 0,
})
const selectedFactory = ref<FactoryDto | null>(null)
const name = ref('')
const numbers = reactive(defaultNumbers())
const opticUnit = ref(CreateOpticDtoOpticUnitEnum.MOA)
const focalPlan = ref(CreateOpticDtoFocalPlanEnum.SFP)
const clickValue = ref('1/4')

const clickValues = {
  [CreateOpticDtoOpticUnitEnum.MOA]: ['1/8', '1/4', '1/2'],
  [CreateOpticDtoOpticUnitEnum.MRAD]: ['1/10'],
}
watch(opticUnit, (unit) => {
  clickValue.value = unit === CreateOpticDtoOpticUnitEnum.MOA ? '1/4' : '1/10'
})

const zoomFields = ['minZoom', 'maxZoom'] as const
const correctionFields = ['maxElevation', 'maxDrift'] as const
const diameterFields = ['bodyDiameter', 'lensDiameter'] as const

function validZoomRange() {
  return Number(numbers.minZoom) <= Number(numbers.maxZoom)
}

const requiredText = (value: string) => Boolean(value?.trim()) || t('optic.required')

function numberInput(field: OpticNumberField) {
  return {
    outlined: true,
    type: 'number' as const,
    min: '0',
    step: '1',
    label: t(`optic.${field}`),
    rules: [
      (value: string) => validOpticInteger(value) || t('optic.invalidInteger'),
      () => !field.endsWith('Zoom') || validZoomRange() || t('optic.invalidZoomRange'),
    ],
    'aria-required': true,
  }
}

// Les saisies numériques arrivent en texte : « 0 » ressaisi ne compte pas comme une modification.
const snapshot = () =>
  JSON.stringify([
    selectedFactory.value?.id,
    name.value,
    opticNumberFields.map((field) => String(numbers[field])),
    opticUnit.value,
    focalPlan.value,
    clickValue.value,
  ])
const initialForm = snapshot()
const isDirty = computed(() => snapshot() !== initialForm)

const discardDialog = ref(false)
let resolveDiscard: ((confirmed: boolean) => void) | undefined
let discardPromise: Promise<boolean> | undefined

function confirmDiscard(): Promise<boolean> {
  if (create.isPending.value) return Promise.resolve(false)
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
  isDirty,
  (dirty) => {
    if (dirty) window.addEventListener('beforeunload', beforeUnload)
    else window.removeEventListener('beforeunload', beforeUnload)
  },
  { flush: 'sync' },
)
onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', beforeUnload)
  finishDiscard(false)
})
defineExpose({ confirmDiscard })

async function onSubmit() {
  if (
    !selectedFactory.value ||
    !name.value.trim() ||
    !opticNumberFields.every((field) => validOpticInteger(numbers[field])) ||
    !validZoomRange() ||
    create.isPending.value
  )
    return
  try {
    await create.mutateAsync({
      name: name.value.trim(),
      factory: { id: selectedFactory.value.id },
      ...Object.fromEntries(opticNumberFields.map((field) => [field, Number(numbers[field])])),
      opticUnit: opticUnit.value,
      focalPlan: focalPlan.value,
      clickValue: clickValue.value,
    })
    $q.notify({ type: 'positive', message: t('optic.createSuccess') })
    emit('onSubmitSuccess', true)
    onReset()
  } catch (error) {
    const duplicate = isAxiosError(error) && error.response?.data?.message === 'error.optic.exist'
    $q.notify({
      type: 'negative',
      message: t(duplicate ? 'optic.duplicate' : 'optic.createError'),
    })
  }
}

function onReset() {
  selectedFactory.value = null
  name.value = ''
  Object.assign(numbers, defaultNumbers())
  opticUnit.value = CreateOpticDtoOpticUnitEnum.MOA
  focalPlan.value = CreateOpticDtoFocalPlanEnum.SFP
  clickValue.value = '1/4'
  formRef.value?.resetValidation()
}
</script>

<style scoped>
.optic-fields {
  min-width: 0;
  border: 1px solid #ccc;
  border-radius: 4px;
  padding: 16px;
}
</style>
