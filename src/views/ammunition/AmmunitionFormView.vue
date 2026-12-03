<template>
  <div class="q-pa-md">
    <div class="bg-white flex flex-center col-auto">
      <h2 class="q-pa-md">Création d'une nouvelle munition</h2>
      <q-form
        ref="formRef"
        @submit.prevent="onSubmit"
        @reset="onReset"
        class="q-gutter-md"
        style="width: 540px"
      >
        <q-input
          v-model="name"
          type="text"
          label="Nom"
          outlined
          :rules="[(val) => Boolean(val && val.trim()) || 'Le nom est requis']"
        />

        <q-input v-model="description" type="text" label="Description" outlined />

        <q-input
          v-model.number="initialSpeed"
          type="number"
          label="Vitesse initiale"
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

        <q-select
          v-model="selectedCaliber"
          :options="calibers"
          label="Calibre"
          option-label="name"
          option-value="id"
          :loading="isLoadingCalibers"
          :disable="isLoadingCalibers || isErrorCalibers"
          outlined
          clearable
          :rules="[(val) => Boolean(val) || 'Veuillez sélectionner un calibre']"
        />

        <q-select
          v-model="selectedFactory"
          :options="factories"
          label="Manufacture"
          option-label="name"
          option-value="id"
          :loading="isLoadingFactories"
          :disable="isLoadingFactories || isErrorFactories"
          outlined
          clearable
          :rules="[(val) => Boolean(val) || 'Veuillez sélectionner une manufacture']"
        />

        <div class="row q-gutter-md justify-end mb-2r">
          <q-btn label="Réinitialiser" type="reset" color="grey-7" flat />
          <q-btn label="Créer" type="submit" color="primary" unelevated />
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

const formRef = ref<QForm | null>(null)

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
  }

  console.log('CreateAmmunitionDto :', payload)
  mutate(payload, {
    onSuccess: (data) => {
      console.log('Ammunition created successfully:', data)
      // Optionally reset the form or navigate to another page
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
