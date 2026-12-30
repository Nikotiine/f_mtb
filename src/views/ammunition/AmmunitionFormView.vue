<template>
  <div class="q-pa-md">
    <h2 class="q-pa-md text-h5">{{ t('ammunition.create') }}</h2>
    <q-banner v-if="isErrorCalibers || isErrorFactories" class="text-negative" role="alert">
      {{ t('ammunition.loadError') }}
    </q-banner>
    <q-form
      ref="formRef"
      class="q-gutter-md full-width"
      @submit.prevent="onSubmit"
      @reset="onReset"
    >
      <q-input
        v-model="name"
        outlined
        :label="t('ammunition.name')"
        :rules="[(value: string) => Boolean(value?.trim()) || t('ammunition.required')]"
        aria-required="true"
      />
      <q-select
        v-model="selectedCaliber"
        outlined
        :label="t('ammunition.caliber')"
        :options="calibers ?? []"
        option-label="name"
        :loading="isLoadingCalibers"
        :disable="isLoadingCalibers || isErrorCalibers"
        :rules="[(value: CaliberDto | null) => Boolean(value) || t('ammunition.required')]"
        aria-required="true"
      />
      <q-select
        v-model="selectedFactory"
        outlined
        :label="t('ammunition.factory')"
        :options="factories ?? []"
        option-label="name"
        :loading="isLoadingFactories"
        :disable="isLoadingFactories || isErrorFactories"
        :rules="[(value: FactoryDto | null) => Boolean(value) || t('ammunition.required')]"
        aria-required="true"
      />
      <q-input
        v-model="weight"
        outlined
        type="number"
        min="1"
        step="1"
        :label="t('ammunition.weight')"
        :rules="[
          (value: string) =>
            validAmmunitionNumber('weight', value) || t('ammunition.invalidWeight'),
        ]"
        aria-required="true"
      />
      <q-input
        v-model="initialSpeed"
        outlined
        type="number"
        min="0.1"
        step="0.1"
        :label="t('ammunition.initialSpeed')"
        :rules="[
          (value: string) =>
            validAmmunitionNumber('initialSpeed', value) || t('ammunition.invalidSpeed'),
        ]"
        aria-required="true"
      />

      <q-input
        v-model="coefficient"
        outlined
        type="number"
        min="0.001"
        step="0.001"
        :label="t('ammunition.ballisticCoefficient')"
        :rules="[
          (value: string) =>
            validAmmunitionNumber('ballisticCoefficient', value) ||
            t('ammunition.invalidCoefficient'),
        ]"
        aria-required="true"
      />

      <q-input v-model="description" outlined :label="t('ammunition.description')" />
      <div class="row q-gutter-md justify-end">
        <q-btn :label="t('reset')" type="reset" color="grey-7" flat />
        <q-btn
          :label="t('confirm')"
          type="submit"
          color="primary"
          :loading="create.isPending.value"
        />
      </div>
    </q-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { isAxiosError } from 'axios'
import { useQuasar, type QForm } from 'quasar'
import { useI18n } from 'vue-i18n'
import type { CaliberDto, FactoryDto } from '@/api/Api.ts'
import { useCalibersQuery } from '@/composables/useCaliber.ts'
import { useFactory } from '@/composables/useFactory.ts'
import { useCreateAmmunitionMutation } from '@/composables/useAmmunition.ts'
import { validAmmunitionNumber } from '@/utils/ammunition.utils.ts'

const emit = defineEmits<{ onSubmitSuccess: [value: boolean] }>()
const { t } = useI18n()
const $q = useQuasar()
const formRef = ref<QForm | null>(null)
const {
  data: calibers,
  isLoading: isLoadingCalibers,
  isError: isErrorCalibers,
} = useCalibersQuery()
const { data: factories, isLoading: isLoadingFactories, isError: isErrorFactories } = useFactory()
const create = useCreateAmmunitionMutation()
const name = ref('')
const description = ref('')
const initialSpeed = ref('')
const weight = ref('')
const coefficient = ref('')
const selectedCaliber = ref<CaliberDto | null>(null)
const selectedFactory = ref<FactoryDto | null>(null)

async function onSubmit() {
  if (
    !selectedCaliber.value ||
    !selectedFactory.value ||
    !name.value.trim() ||
    !validAmmunitionNumber('initialSpeed', initialSpeed.value) ||
    !validAmmunitionNumber('weight', weight.value) ||
    !validAmmunitionNumber('ballisticCoefficient', coefficient.value) ||
    create.isPending.value
  )
    return
  try {
    await create.mutateAsync({
      name: name.value.trim(),
      description: description.value.trim(),
      initialSpeed: Number(initialSpeed.value),
      weight: Number(weight.value),
      ballisticCoefficient: Number(coefficient.value),
      factory: { id: selectedFactory.value.id },
      caliber: { id: selectedCaliber.value.id },
    })
    $q.notify({ type: 'positive', message: t('ammunition.createSuccess') })
    emit('onSubmitSuccess', true)
    onReset()
  } catch (error) {
    const duplicate =
      isAxiosError(error) && error.response?.data?.message === 'error.ammunition.exist'
    $q.notify({
      type: 'negative',
      message: t(duplicate ? 'ammunition.duplicate' : 'ammunition.createError'),
    })
  }
}

function onReset() {
  name.value = ''
  description.value = ''
  initialSpeed.value = ''
  weight.value = ''
  coefficient.value = ''
  selectedCaliber.value = null
  selectedFactory.value = null
  formRef.value?.resetValidation()
}
</script>
