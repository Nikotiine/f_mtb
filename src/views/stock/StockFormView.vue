<template>
  <div class="q-pa-md">
    <div class="bg-white column flex-center col-auto">
      <h2 class="q-pa-md text-h5 text-center bg-white">{{ t('stock.addTitle') }}</h2>
      <q-form
        ref="formRef"
        @submit.prevent="onSubmit"
        @reset="onReset"
        class="q-gutter-md full-width"
      >
        <q-select
          v-model="selectedAmmunition"
          :options="groupedOptions"
          option-label="label"
          option-value="value"
          :label="t('stock.selectAmmunition')"
          outlined
          clearable
          emit-value
          map-options
          :loading="isLoading"
        >
          <template v-slot:selected-item="scope">
            {{ scope.opt.label }} - {{ scope.opt.initialSpeed }} m/s
          </template>
          <!-- Personnalisation du rendu des options dans le menu -->
          <template v-slot:option="scope">
            <!-- Cas 1 : C'est un en-tête de calibre -->
            <template v-if="scope.opt.isHeader">
              <q-item dense class="bg-grey-2 text-weight-bold text-primary">
                <q-item-section>
                  {{ t('ammunition.caliber') }} : {{ scope.opt.label }}
                </q-item-section>
              </q-item>
              <q-separator />
            </template>

            <!-- Cas 2 : C'est une munition normale -->
            <q-item v-else v-bind="scope.itemProps">
              <q-item-section>
                <q-item-label>{{ scope.opt.label }}</q-item-label>
                <!-- Optionnel : afficher des détails supplémentaires si besoin -->
                <q-item-label caption
                  >{{ t('ammunition.initialSpeed') }} :
                  {{ scope.opt.initialSpeed }} m/s</q-item-label
                >
              </q-item-section>
            </q-item>
          </template>
        </q-select>

        <q-input
          v-model.number="boxQuantity"
          type="number"
          :label="t('stock.boxQuantity')"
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
          :label="t('stock.boxPackaging')"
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
          :label="t('stock.quantityOutOfBox')"
          min="0"
          step="1"
          outlined
          :rules="nonNegativeIntRules"
          @keydown="blockNonIntegerKeys"
          @blur="sanitizeNonNegativeInt('quantityOutOfBox')"
        />

        <div class="row q-gutter-sm justify-end mb-2r">
          <q-btn :label="t('reset')" type="reset" color="grey-7" flat />
          <q-btn :label="t('confirm')" type="submit" color="primary" unelevated />
        </div>
      </q-form>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import type { QForm } from 'quasar'
import type { AmmunitionDto, AmmunitionStockCreateDto } from '@/api/Api.ts'
import { useAmmunitionsQuery } from '@/composables/useAmmunition.ts'
import { useCreateStockMutation } from '@/composables/useStock.ts'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'

const formRef = ref<QForm | null>(null)
const { t } = useI18n()
const $q = useQuasar()
const { data: ammunitions, isLoading } = useAmmunitionsQuery()
const { mutate } = useCreateStockMutation()
const selectedAmmunition = ref<number | null>(null)
const boxQuantity = ref<number>(0)
const boxPackaging = ref<number>(50)
const quantityOutOfBox = ref<number>(0)
const emit = defineEmits<{
  (e: 'onSubmitSuccess', val: boolean): boolean
}>()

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

  const ammunition = ammunitions.value?.find((item) => item.id === selectedAmmunition.value)
  if (!ammunition) {
    return
  }

  const payload: AmmunitionStockCreateDto = {
    ammunition,
    boxQuantity: boxQuantity.value,
    boxPackaging: boxPackaging.value,
    quantityOutOfBox: quantityOutOfBox.value,
  }
  mutate(payload, {
    onSuccess: () => {
      emit('onSubmitSuccess', true)
      onReset()
    },
    onError: () => $q.notify({ type: 'negative', message: t('stock.createError') }),
  })
}

function onReset() {
  selectedAmmunition.value = null
  boxQuantity.value = 0
  boxPackaging.value = 0
  quantityOutOfBox.value = 0
  formRef.value?.resetValidation()
}
export interface AmmunitionSelectOption {
  label: string
  value?: string | number
  initialSpeed?: number
  caliber?: AmmunitionDto['caliber']
  isHeader?: boolean
  disable?: boolean
}

const groupedOptions = computed<AmmunitionSelectOption[]>(() => {
  if (!ammunitions.value) return []

  const grouped: Record<string, AmmunitionDto[]> = {}

  // 1. Regrouper les munitions par clé de calibre
  for (const ammo of ammunitions.value) {
    const caliberKey = String(ammo.caliber?.id ?? 0)
    if (!grouped[caliberKey]) {
      grouped[caliberKey] = []
    }
    grouped[caliberKey].push(ammo)
  }

  const optionsArray: AmmunitionSelectOption[] = []

  // 2. Construire le tableau plat avec les en-têtes de calibres
  for (const [caliberKey, ammoList] of Object.entries(grouped)) {
    const headerLabel = ammoList[0]?.caliber?.name ?? caliberKey

    // Ajout de l'en-tête (désactivé)
    optionsArray.push({
      label: String(headerLabel),
      isHeader: true,
      disable: true,
    })

    // Ajout des munitions de ce calibre
    for (const ammo of ammoList) {
      optionsArray.push({
        label: `${ammo.factory?.name ?? ''} - ${ammo.name ?? ''}`.trim(),
        value: ammo.id,
        initialSpeed: ammo.initialSpeed,
        caliber: ammo.caliber,
      })
    }
  }

  return optionsArray
})
</script>
