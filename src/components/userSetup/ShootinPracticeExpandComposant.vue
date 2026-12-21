<template>
  <div class="example-row-equal-width mt-2r">
    <div class="row">
      <div class="col">
        <span class="text-primary">{{ t('practice.shootingAt') }}:</span>
        {{ DateFormatter(props.shootingAt, 'short') }}
      </div>
      <div class="col">
        <span class="text-primary">{{ t('practice.temperature') }}:</span> {{ props.temperature }}°
        <q-popup-edit
          v-model="props.temperature"
          auto-save
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateTemperature')"
        >
          <q-input v-model="scope.value" dense autofocus type="number" />
        </q-popup-edit>
      </div>
      <div class="col">
        <span class="text-primary">{{ t('practice.pressure') }}:</span>
        {{ props.pressure }} hPa
        <q-popup-edit
          v-model="props.pressure"
          auto-save
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updatePressure')"
        >
          <q-input v-model="scope.value" dense autofocus type="number" />
        </q-popup-edit>
      </div>
    </div>

    <div class="row">
      <div class="col">
        <span class="text-primary">{{ t('practice.humidity') }} :</span> {{ props.humidity }} %
        <q-popup-edit
          v-model="props.humidity"
          auto-save
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateHumidity')"
        >
          <q-input v-model="scope.value" dense autofocus type="number" />
        </q-popup-edit>
      </div>
      <div class="col">
        <span class="text-primary">{{ t('practice.windDirection') }}:</span>
        {{ props.windDirection }}
        <q-popup-edit
          v-model="props.windDirection"
          auto-save
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateWindDirection')"
        >
          <q-select
            v-model="scope.value"
            :options="windDirectionOptions"
            label="Direction du vent"
            outlined
            dense
            autofocus
          />
        </q-popup-edit>
      </div>
      <div class="col">
        <span class="text-primary">{{ t('practice.windSpeed') }}:</span> {{ props.windSpeed }} m/s
        <q-popup-edit
          v-model="props.windSpeed"
          auto-save
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateWindSpeed')"
        >
          <q-input v-model="scope.value" dense autofocus type="number" />
        </q-popup-edit>
      </div>
    </div>
    <div class="row">
      <div class="col">
        <span class="text-primary"> {{ t('practice.spread') }}:</span> {{ props.spread }}
        <q-popup-edit
          v-model="props.spread"
          auto-save
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateSpread')"
        >
          <q-input v-model="scope.value" dense autofocus type="number" />
        </q-popup-edit>
      </div>
      <div class="col">
        <span class="text-primary">{{ t('practice.standardDeviation') }}:</span>
        {{ props.standardDeviation }}
        <q-popup-edit
          v-model="props.standardDeviation"
          auto-save
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateStandardDeviation')"
        >
          <q-input v-model="scope.value" dense autofocus type="number" />
        </q-popup-edit>
      </div>
      <div class="col">
        <span class="text-primary">{{ t('practice.minAmmoSpeed') }}:</span>
        {{ props.minAmmoSpeed }} m/s
        <q-popup-edit
          v-model="props.minAmmoSpeed"
          auto-save
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateMinAmmoSpeed')"
        >
          <q-input v-model="scope.value" dense autofocus type="number" />
        </q-popup-edit>
      </div>
      <div class="col">
        <span class="text-primary">{{ t('practice.minAmmoSpeed') }}:</span>
        {{ props.maxAmmoSpeed }} m/s
        <q-popup-edit
          v-model="props.maxAmmoSpeed"
          auto-save
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateMaxAmmoSpeed')"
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
          v-model="props.elevationCorrection"
          auto-save
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateElevationCorrection')"
        >
          <q-input v-model="scope.value" dense autofocus type="number" />
        </q-popup-edit>
      </div>
      <div class="col">
        <span class="text-primary">{{ t('practice.driftCorrection') }}:</span>
        {{ props.driftCorrection }}
        <q-popup-edit
          v-model="props.driftCorrection"
          auto-save
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateDriftCorrection')"
        >
          <q-input v-model="scope.value" dense autofocus type="number" />
        </q-popup-edit>
      </div>
    </div>
    <div class="row">
      <div class="col">{{ t('practice.notes') }} {{ props.notes }}</div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { DateFormatter } from '@/utils/formatter.utils.ts'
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
const props = defineProps<ShootingPracticeExpandProps>()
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
