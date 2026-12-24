<template>
  <div class="q-pa-md">
    <div class="bg-white column flex-center col-auto">
      <h2 class="q-pa-md text-h5">{{ t('ammunition.create') }}</h2>
      <q-form
        ref="formRef"
        @submit.prevent="onSubmit"
        @reset="onReset"
        class="q-gutter-md full-width"
      >
        <q-input
          v-model="name"
          type="text"
          aria-required="true"
          outlined
          label-slot
          :rules="[(val) => Boolean(val && val.trim()) || 'Le nom est requis']"
        >
          <template #label>
            {{ t('ammunition.name') }} <span class="text-weight-bold text-red-10">*</span>
          </template>
        </q-input>

        <q-input
          v-model.number="initialSpeed"
          type="number"
          :label="t('ammunition.initialSpeed')"
          min="0"
          step="any"
          outlined
          :rules="[
            (val) => {
              if (val === null || val === '') return 'La vitesse initiale est requise'
              const num = Number(val)
              return (
                (!Number.isNaN(num) && Number.isFinite(num) && num >= 0) ||
                'Doit être supérieur ou égal à 0'
              )
            },
          ]"
          @keydown="blockNonNumericKeys"
          @blur="sanitizeSpeed"
        />
        <q-input
          v-model.number="weight"
          type="number"
          :label="t('ammunition.weight')"
          min="0"
          step="any"
          outlined
          :rules="[
            (val) => {
              if (val === null || val === '') return 'Le poids de l ogive est requis'
              const num = Number(val)
              return (
                (!Number.isNaN(num) && Number.isFinite(num) && num >= 0) ||
                'Doit être supérieur ou égal à 0'
              )
            },
          ]"
          @keydown="blockNonNumericKeys"
          @blur="sanitizeSpeed"
        />
        <q-input
          v-model.number="coef"
          type="number"
          :label="t('ammunition.weight')"
          min="0"
          step="any"
          outlined
          :rules="[
            (val) => {
              if (val === null || val === '') return 'Le poids de l ogive est requis'
              return true
            },
          ]"
          @keydown="blockNonNumericKeys"
        />

        <q-select
          v-model="selectedCaliber"
          :options="calibers"
          option-label="name"
          option-value="id"
          label-slot
          :loading="isLoadingCalibers"
          :disable="isLoadingCalibers || isErrorCalibers"
          outlined
          clearable
          :rules="[(val) => Boolean(val) || 'Veuillez sélectionner un calibre']"
        >
          <template #label>
            {{ t('ammunition.caliber') }} <span class="text-weight-bold text-red-10">*</span>
          </template>
        </q-select>

        <q-select
          v-model="selectedFactory"
          :options="factories"
          label-slot
          option-label="name"
          option-value="id"
          :loading="isLoadingFactories"
          :disable="isLoadingFactories || isErrorFactories"
          outlined
          clearable
          :rules="[(val) => Boolean(val) || 'Veuillez sélectionner une manufacture']"
        >
          <template #label>
            {{ t('ammunition.factory') }} <span class="text-weight-bold text-red-10">*</span>
          </template>
        </q-select>
        <q-input v-model="description" type="text" label="Description" outlined />
        <div class="row q-gutter-md justify-end mb-2r">
          <q-btn :label="t('reset')" type="reset" color="grey-7" flat />
          <q-btn :label="t('confirm')" type="submit" color="primary" unelevated />
        </div>
      </q-form>
    </div>
  </div>
</template>
<script setup lang="ts">
import type { CaliberDto, CreateAmmunitionDto, FactoryDto } from '@/api/Api.ts'
import { ref } from 'vue'
import type { QForm } from 'quasar'
import { useCalibersQuery } from '@/composables/useCaliber.ts'
import { useFactory } from '@/composables/useFactory.ts'
import { useCreateAmmunitionMutation } from '@/composables/useAmmunition.ts'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const formRef = ref<QForm | null>(null)
const emit = defineEmits<{
  (e: 'onSubmitSuccess', val: boolean): boolean
}>()
// À remplir avec vos données (ex. depuis vos queries / API)
const {
  data: calibers,
  isLoading: isLoadingCalibers,
  isError: isErrorCalibers,
} = useCalibersQuery()
const { data: factories, isLoading: isLoadingFactories, isError: isErrorFactories } = useFactory()
const selectedCaliber = ref<CaliberDto | null>(null)
const { mutate } = useCreateAmmunitionMutation()
const name = ref<string>('')
const description = ref<string>('')
const initialSpeed = ref<number>(0)
const weight = ref<number>(0)
const coef = ref<number>(0)

const selectedFactory = ref<FactoryDto | null>(null)

function blockNonNumericKeys(event: KeyboardEvent) {
  if (['-', '+', 'e', 'E'].includes(event.key)) {
    event.preventDefault()
  }
}

function sanitizeSpeed() {
  const num = Number(initialSpeed.value)
  initialSpeed.value = Number.isFinite(num) && num >= 0 ? num : 0
}

async function onSubmit() {
  sanitizeSpeed()

  if (!selectedCaliber.value || !selectedFactory.value) {
    return
  }

  const payload: CreateAmmunitionDto = {
    name: name.value.trim(),
    description: description.value.trim(),
    initialSpeed: initialSpeed.value,
    caliber: selectedCaliber.value,
    factory: selectedFactory.value,
    weight: weight.value,
    ballisticCoefficient: coef.value,
  }

  mutate(payload, {
    onSuccess: (data) => {
      emit('onSubmitSuccess', true)
      onReset()
    },
    onError: (error) => {
      console.error('Error creating ammunition:', error)
      // Handle error (e.g., show a notification)
    },
  })
}

function onReset() {
  name.value = ''
  description.value = ''
  initialSpeed.value = 0
  selectedCaliber.value = null
  selectedFactory.value = null
  formRef.value?.resetValidation()
}
</script>

<style scoped></style>
