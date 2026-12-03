<script setup lang="ts">
import { ref } from 'vue'
import type { QForm } from 'quasar'
import type { AmmunitionDto, AmmunitionStockCreateDto } from '@/api/Api.ts'
import { useAmmunitionsQuery } from '@/composables/useAmmunition.ts'

const formRef = ref<QForm | null>(null)

// À remplir avec vos données (ex. depuis une query / API)
const ammunitionOptions = ref<AmmunitionDto[]>([])
const { data, isError, isLoading } = useAmmunitionsQuery()
const selectedAmmunition = ref<AmmunitionDto | null>(null)
const boxQuantity = ref<number>(0)
const boxPackaging = ref<number>(0)
const quantityOutOfBox = ref<number>(0)

// Empêche la saisie des caractères -, +, ., e, E dans les inputs numériques
function blockNonIntegerKeys(event: KeyboardEvent) {
  if (['-', '+', '.', ',', 'e', 'E'].includes(event.key)) {
    event.preventDefault()
  }
}

// Normalise la valeur en entier >= 0 (utile au blur / collage)
function sanitizeNonNegativeInt(field: 'boxQuantity' | 'boxPackaging' | 'quantityOutOfBox') {
  const map = { boxQuantity, boxPackaging, quantityOutOfBox }
  const raw = Number(map[field].value)
  if (!Number.isFinite(raw) || raw < 0) {
    map[field].value = 0
    return
  }
  map[field].value = Math.trunc(raw)
}

const nonNegativeIntRules = [
  (val: number | string | null) => {
    if (val === null || val === '') return 'Valeur requise'
    const num = Number(val)
    if (!Number.isInteger(num) || num < 0) {
      return 'Doit être un entier supérieur ou égal à 0'
    }
    return true
  },
]

async function onSubmit() {
  sanitizeNonNegativeInt('boxQuantity')
  sanitizeNonNegativeInt('boxPackaging')
  sanitizeNonNegativeInt('quantityOutOfBox')

  if (!selectedAmmunition.value) {
    return
  }

  const payload: AmmunitionStockCreateDto = {
    ammunition: selectedAmmunition.value,
    boxQuantity: boxQuantity.value,
    boxPackaging: boxPackaging.value,
    quantityOutOfBox: quantityOutOfBox.value,
  }

  console.log('AmmunitionStockCreateDto :', payload)
}

function onReset() {
  selectedAmmunition.value = null
  boxQuantity.value = 0
  boxPackaging.value = 0
  quantityOutOfBox.value = 0
  formRef.value?.resetValidation()
}
</script>

<template>
  <div class="q-pa-md bg-white q-mx-auto">
    <q-form ref="formRef" @submit.prevent="onSubmit" @reset="onReset" class="q-gutter-md">
      <q-select
        v-model="selectedAmmunition"
        :options="data"
        label="Munition"
        option-label="name"
        option-value="id"
        outlined
        :loading="isLoading"
        :disable="isLoading || isError"
        clearable
        :rules="[(val) => Boolean(val) || 'Veuillez sélectionner une munition']"
      />

      <q-input
        v-model.number="boxQuantity"
        type="number"
        label="Nombre de boîtes (boxQuantity)"
        min="0"
        step="1"
        outlined
        :rules="nonNegativeIntRules"
        @keydown="blockNonIntegerKeys"
        @blur="sanitizeNonNegativeInt('boxQuantity')"
      />

      <q-input
        v-model.number="boxPackaging"
        type="number"
        label="Conditionnement par boîte (boxPackaging)"
        min="0"
        step="1"
        outlined
        :rules="nonNegativeIntRules"
        @keydown="blockNonIntegerKeys"
        @blur="sanitizeNonNegativeInt('boxPackaging')"
      />

      <q-input
        v-model.number="quantityOutOfBox"
        type="number"
        label="Quantité hors boîte (quantityOutOfBox)"
        min="0"
        step="1"
        outlined
        :rules="nonNegativeIntRules"
        @keydown="blockNonIntegerKeys"
        @blur="sanitizeNonNegativeInt('quantityOutOfBox')"
      />

      <div class="row q-gutter-sm justify-end">
        <q-btn label="Réinitialiser" type="reset" color="grey-7" flat />
        <q-btn label="Valider" type="submit" color="primary" unelevated />
      </div>
    </q-form>
  </div>
</template>
