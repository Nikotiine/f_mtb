<template>
  <q-card class="q-pa-md">
    <q-card-section>
      <div class="text-h6">Nouvelle séance de tir</div>
    </q-card-section>

    <q-separator />

    <q-card-section>
      <q-form ref="formRef" class="q-gutter-md" @submit.prevent="onSubmit" @reset="onReset">
        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-6">
            <q-select
              v-model="form.ammunition"
              :options="ammunitionOptions"
              option-label="name"
              label="Munition"
              outlined
              clearable
              :rules="[requiredRule]"
            />
          </div>

          <div class="col-12 col-md-6">
            <q-select
              v-model="form.range"
              :options="rangeOptions"
              label="Pas de tir / Stand (range)"
              outlined
              :rules="[requiredRule]"
            />
          </div>
        </div>

        <div class="row q-col-gutter-md">
          <div class="col-12 col-sm-4">
            <q-input
              v-model.number="form.distance"
              type="number"
              label="Distance (m)"
              outlined
              :rules="[positiveNumberRule]"
            />
          </div>

          <div class="col-12 col-sm-4">
            <q-input
              v-model.number="form.numberOfShots"
              type="number"
              label="Nombre de coups"
              outlined
              :rules="[positiveNumberRule]"
            />
          </div>

          <div class="col-12 col-sm-4">
            <q-input
              v-model="form.shootingAt"
              type="datetime-local"
              label="Date et heure de tir"
              outlined
              stack-label
              :rules="[requiredRule]"
            />
          </div>
        </div>

        <div class="row q-col-gutter-md">
          <div class="col-12 col-sm-6 col-md-3">
            <q-input
              v-model.number="form.temperature"
              type="number"
              step="0.1"
              label="Température (°C)"
              outlined
              :rules="[requiredRule]"
            />
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <q-input
              v-model.number="form.humidity"
              type="number"
              step="0.1"
              label="Humidité (%)"
              outlined
              :rules="[requiredRule]"
            />
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <q-input
              v-model.number="form.pressure"
              type="number"
              step="0.1"
              label="Pression (hPa)"
              outlined
              :rules="[requiredRule]"
            />
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <q-input
              v-model.number="form.windSpeed"
              type="number"
              step="0.1"
              label="Vitesse du vent"
              outlined
              :rules="[positiveNumberRule]"
            />
          </div>
        </div>

        <div class="row q-col-gutter-md">
          <div class="col-12 col-sm-6">
            <q-select
              v-model="form.windDirection"
              :options="windDirectionOptions"
              label="Direction du vent"
              outlined
              :rules="[requiredRule]"
            />
          </div>
        </div>

        <q-input v-model="form.notes" type="textarea" label="Notes" outlined autogrow />

        <div class="row justify-end q-gutter-sm">
          <q-btn label="Réinitialiser" type="reset" flat color="grey-7" />
          <q-btn label="Enregistrer" type="submit" color="primary" />
        </div>
      </q-form>
    </q-card-section>
  </q-card>
</template>
<script setup lang="ts">
import type { AmmunitionDto, ShootingPracticeCreateDto } from '@/api/Api.ts'
import type { QForm } from 'quasar'
import { reactive, ref } from 'vue'

const props = defineProps<{
  weaponId: number
  caliberId: number
  userSetupId: number
}>()
const emit = defineEmits<{
  (e: 'onSubmitSuccess', val: boolean): boolean
}>()

// À alimenter de votre côté (ex. via defineModel / props / query)
const ammunitionOptions = defineModel<AmmunitionDto[]>('ammunitionOptions', {
  default: () => [],
})

const rangeOptions: string[] = ['25m', '50m', '100m', '200m', '300m', '600m']

const windDirectionOptions: string[] = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO']

const formRef = ref<QForm | null>(null)

const getNowDateTimeLocal = () => new Date().toISOString().slice(0, 16)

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
}

const form = reactive<ShootingPracticeFormState>({
  shootingAt: getNowDateTimeLocal(),
  distance: 100,
  range: '100m',
  temperature: null,
  humidity: null,
  windSpeed: null,
  windDirection: 'N',
  pressure: null,
  numberOfShots: null,
  ammunition: null,
  notes: '',
})

const requiredRule = (val: unknown) =>
  (val !== null && val !== undefined && val !== '') || 'Champ obligatoire'

const positiveNumberRule = (val: number | null) =>
  (val !== null && !Number.isNaN(Number(val)) && Number(val) >= 0) ||
  'Valeur numérique valide requise'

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
  }
  console.log('submit', payload)

  //emit('submit', payload)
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
</script>

<style scoped></style>
