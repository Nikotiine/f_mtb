<template>
  <div class="example-row-equal-width mt-2r">
    <div class="row">
      <div class="col">
        <span class="text-primary">{{ t('practice.shootingAt') }}:</span>
        {{ DateFormatter(props.shootingAt, 'medium') }}
        <q-popup-edit
          :model-value="dateTimeLocal(props.shootingAt)"
          :disable="disabled"
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateShootingAt')"
          @save="emit('save', 'shootingAt', $event)"
        >
          <q-input v-model="scope.value" dense autofocus type="datetime-local" step="1" />
        </q-popup-edit>
      </div>
      <div class="col">
        <span class="text-primary">{{ t('practice.temperature') }}:</span> {{ props.temperature }}°
        <q-popup-edit
          :model-value="props.temperature"
          :disable="disabled"
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateTemperature')"
          @save="emit('save', 'temperature', $event)"
        >
          <q-input v-model="scope.value" dense autofocus type="number" step="0.01" />
        </q-popup-edit>
      </div>
      <div class="col">
        <span class="text-primary">{{ t('practice.pressure') }}:</span>
        {{ props.pressure }} hPa
        <q-popup-edit
          :model-value="props.pressure"
          :disable="disabled"
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updatePressure')"
          @save="emit('save', 'pressure', $event)"
        >
          <q-input v-model="scope.value" dense autofocus type="number" step="0.01" />
        </q-popup-edit>
      </div>
    </div>

    <div class="row">
      <div class="col">
        <span class="text-primary">{{ t('practice.humidity') }} :</span> {{ props.humidity }} %
        <q-popup-edit
          :model-value="props.humidity"
          :disable="disabled"
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateHumidity')"
          @save="emit('save', 'humidity', $event)"
        >
          <q-input v-model="scope.value" dense autofocus type="number" step="1" />
        </q-popup-edit>
      </div>
      <div class="col">
        <span class="text-primary">{{ t('practice.windDirection') }}:</span>
        {{ props.windDirection }}
        <q-popup-edit
          :model-value="props.windDirection"
          :disable="disabled"
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateWindDirection')"
          @save="emit('save', 'windDirection', $event)"
        >
          <q-select
            v-model="scope.value"
            :options="windDirectionOptions"
            :label="t('practice.windDirection')"
            outlined
            dense
            autofocus
          />
        </q-popup-edit>
      </div>
      <div class="col">
        <span class="text-primary">{{ t('practice.windSpeed') }}:</span> {{ props.windSpeed }} m/s
        <q-popup-edit
          :model-value="props.windSpeed"
          :disable="disabled"
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateWindSpeed')"
          @save="emit('save', 'windSpeed', $event)"
        >
          <q-input v-model="scope.value" dense autofocus type="number" step="0.01" />
        </q-popup-edit>
      </div>
    </div>
    <div class="row">
      <div class="col">
        <span class="text-primary"> {{ t('practice.spread') }}:</span> {{ props.spread }}
        <q-popup-edit
          :model-value="props.spread"
          :disable="disabled"
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateSpread')"
          @save="emit('save', 'spread', $event)"
        >
          <q-input v-model="scope.value" dense autofocus type="number" />
        </q-popup-edit>
      </div>
      <div class="col">
        <span class="text-primary">{{ t('practice.standardDeviation') }}:</span>
        {{ props.standardDeviation }}
        <q-popup-edit
          :model-value="props.standardDeviation"
          :disable="disabled"
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateStandardDeviation')"
          @save="emit('save', 'standardDeviation', $event)"
        >
          <q-input v-model="scope.value" dense autofocus type="number" />
        </q-popup-edit>
      </div>
      <div class="col">
        <span class="text-primary">{{ t('practice.minAmmoSpeed') }}:</span>
        {{ props.minAmmoSpeed }} m/s
        <q-popup-edit
          :model-value="props.minAmmoSpeed"
          :disable="disabled"
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateMinAmmoSpeed')"
          @save="emit('save', 'minAmmoSpeed', $event)"
        >
          <q-input v-model="scope.value" dense autofocus type="number" />
        </q-popup-edit>
      </div>
      <div class="col">
        <span class="text-primary">{{ t('practice.maxAmmoSpeed') }}:</span>
        {{ props.maxAmmoSpeed }} m/s
        <q-popup-edit
          :model-value="props.maxAmmoSpeed"
          :disable="disabled"
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateMaxAmmoSpeed')"
          @save="emit('save', 'maxAmmoSpeed', $event)"
        >
          <q-input v-model="scope.value" dense autofocus type="number" />
        </q-popup-edit>
      </div>
    </div>
    <div class="row">
      <div class="col">
        <span class="text-primary">{{ t('practice.elevationCorrection') }}:</span>
        {{ props.elevationCorrection }}
        <q-popup-edit
          :model-value="props.elevationCorrection"
          :disable="disabled"
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateElevationCorrection')"
          @save="emit('save', 'elevationCorrection', $event)"
        >
          <q-input v-model="scope.value" dense autofocus type="number" />
        </q-popup-edit>
      </div>
      <div class="col">
        <span class="text-primary">{{ t('practice.driftCorrection') }}:</span>
        {{ props.driftCorrection }}
        <q-popup-edit
          :model-value="props.driftCorrection"
          :disable="disabled"
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateDriftCorrection')"
          @save="emit('save', 'driftCorrection', $event)"
        >
          <q-input v-model="scope.value" dense autofocus type="number" />
        </q-popup-edit>
      </div>
    </div>
    <div class="row">
      <div class="col">
        <span class="text-primary">{{ t('practice.notes') }}:</span> {{ props.notes }}
        <q-popup-edit
          :model-value="props.notes"
          :disable="disabled"
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateNotes')"
          @save="emit('save', 'notes', $event)"
        >
          <q-input v-model="scope.value" dense autofocus type="textarea" />
        </q-popup-edit>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { DateFormatter, dateTimeLocal } from '@/utils/formatter.utils.ts'
import { useI18n } from 'vue-i18n'
import { getWindDirectionOptions } from '@/services/shootingPractice.service.ts'
const { t } = useI18n()
export interface ShootingPracticeExpandProps {
  pressure: number
  temperature: number
  humidity: number
  windSpeed: number
  windDirection: string
  notes: string
  shootingAt: string
  elevationCorrection: number
  driftCorrection: number
  standardDeviation: number
  spread: number
  minAmmoSpeed: number
  maxAmmoSpeed: number
}
export type EditablePracticeField = keyof ShootingPracticeExpandProps
const props = defineProps<ShootingPracticeExpandProps & { disabled?: boolean }>()
const emit = defineEmits<{
  save: [field: EditablePracticeField, value: string | number]
}>()
const windDirectionOptions: string[] = getWindDirectionOptions()
</script>

<style scoped lang="sass">
.example-row-equal-width
  .row > div
    padding: 10px 15px
    background: rgba(#999,.15)
    border: 1px solid rgba(#999,.2)
  .row + .row
    margin-top: 1rem
</style>
