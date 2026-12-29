<template>
  <div class="example-row-equal-width mt-2r" @keydown="openKeyboardEditor">
    <div class="row">
      <div class="col" role="button" :tabindex="disabled ? -1 : 0" :aria-disabled="disabled">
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
          <q-input
            v-model="scope.value"
            dense
            autofocus
            type="datetime-local"
            step="1"
            :aria-label="t('practice.shootingAt')"
          />
        </q-popup-edit>
      </div>
      <div class="col" role="button" :tabindex="disabled ? -1 : 0" :aria-disabled="disabled">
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
          <q-input
            v-model="scope.value"
            dense
            autofocus
            type="number"
            step="0.01"
            :aria-label="t('practice.temperature')"
          />
        </q-popup-edit>
      </div>
      <div class="col" role="button" :tabindex="disabled ? -1 : 0" :aria-disabled="disabled">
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
          <q-input
            v-model="scope.value"
            dense
            autofocus
            type="number"
            step="0.01"
            :aria-label="t('practice.pressure')"
          />
        </q-popup-edit>
      </div>
    </div>

    <div class="row">
      <div class="col" role="button" :tabindex="disabled ? -1 : 0" :aria-disabled="disabled">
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
          <q-input
            v-model="scope.value"
            dense
            autofocus
            type="number"
            step="1"
            :aria-label="t('practice.humidity')"
          />
        </q-popup-edit>
      </div>
      <div class="col" role="button" :tabindex="disabled ? -1 : 0" :aria-disabled="disabled">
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
      <div class="col" role="button" :tabindex="disabled ? -1 : 0" :aria-disabled="disabled">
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
          <q-input
            v-model="scope.value"
            dense
            autofocus
            type="number"
            step="0.01"
            :aria-label="t('practice.windSpeed')"
          />
        </q-popup-edit>
      </div>
    </div>
    <div class="row">
      <div class="col" role="button" :tabindex="disabled ? -1 : 0" :aria-disabled="disabled">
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
          <q-input
            v-model="scope.value"
            dense
            autofocus
            type="number"
            step="0.01"
            :aria-label="t('practice.spread')"
          />
        </q-popup-edit>
      </div>
      <div class="col" role="button" :tabindex="disabled ? -1 : 0" :aria-disabled="disabled">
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
          <q-input
            v-model="scope.value"
            dense
            autofocus
            type="number"
            step="0.01"
            :aria-label="t('practice.standardDeviation')"
          />
        </q-popup-edit>
      </div>
      <div class="col" role="button" :tabindex="disabled ? -1 : 0" :aria-disabled="disabled">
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
          <q-input
            v-model="scope.value"
            dense
            autofocus
            type="number"
            step="0.01"
            :aria-label="t('practice.minAmmoSpeed')"
          />
        </q-popup-edit>
      </div>
      <div class="col" role="button" :tabindex="disabled ? -1 : 0" :aria-disabled="disabled">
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
          <q-input
            v-model="scope.value"
            dense
            autofocus
            type="number"
            step="0.01"
            :aria-label="t('practice.maxAmmoSpeed')"
          />
        </q-popup-edit>
      </div>
      <div class="col" role="button" :tabindex="disabled ? -1 : 0" :aria-disabled="disabled">
        <span class="text-primary">{{ t('practice.averageSpeed') }}:</span>
        {{ props.averageSpeed }} m/s
        <q-popup-edit
          :model-value="props.averageSpeed"
          :disable="disabled"
          #default="scope"
          buttons
          :label-cancel="t('cancel')"
          :label-set="t('validate')"
          :title="t('practice.updateAverageSpeed')"
          @save="emit('save', 'averageSpeed', $event)"
        >
          <q-input
            v-model="scope.value"
            dense
            autofocus
            type="number"
            step="0.01"
            :aria-label="t('practice.averageSpeed')"
          />
        </q-popup-edit>
      </div>
    </div>
    <div class="row">
      <div class="col" role="button" :tabindex="disabled ? -1 : 0" :aria-disabled="disabled">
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
          <q-input
            v-model="scope.value"
            dense
            autofocus
            type="number"
            :aria-label="t('practice.elevationCorrection')"
          />
        </q-popup-edit>
      </div>
      <div class="col" role="button" :tabindex="disabled ? -1 : 0" :aria-disabled="disabled">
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
          <q-input
            v-model="scope.value"
            dense
            autofocus
            type="number"
            :aria-label="t('practice.driftCorrection')"
          />
        </q-popup-edit>
      </div>
      <div class="col">
        <span class="text-primary">{{ t('setup.zeroingDistance') }}:</span>
        {{ props.zeroingDistance }} m
      </div>
    </div>
    <div class="row">
      <div class="col" role="button" :tabindex="disabled ? -1 : 0" :aria-disabled="disabled">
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
          <q-input
            v-model="scope.value"
            dense
            autofocus
            type="textarea"
            :aria-label="t('practice.notes')"
          />
        </q-popup-edit>
      </div>
    </div>
    <div class="flex justify-end q-gutter-sm q-mt-md">
      <q-btn
        v-if="shotCount && chartTo"
        outline
        color="primary"
        icon="show_chart"
        :label="t('practice.showSpeedChart')"
        :disable="disabled"
        :to="chartTo"
      />
      <xero-import-button :disabled="disabled" @imported="emit('import', $event)" />
    </div>
  </div>
</template>
<script setup lang="ts">
import { DateFormatter, dateTimeLocal } from '@/utils/formatter.utils.ts'
import { useI18n } from 'vue-i18n'
import type { RouteLocationRaw } from 'vue-router'
import { getWindDirectionOptions } from '@/services/shootingPractice.service.ts'
import XeroImportButton from '@/components/userSetup/XeroImportButton.vue'
import type { XeroSession } from '@/utils/xeroCsv.utils.ts'
const { t } = useI18n()
export interface ShootingPracticeExpandProps {
  pressure: number
  temperature: number
  humidity: number
  windSpeed: number
  windDirection: string
  notes: string
  shootingAt: string
  zeroingDistance: number
  elevationCorrection: number
  driftCorrection: number
  standardDeviation: number
  spread: number
  minAmmoSpeed: number
  maxAmmoSpeed: number
  averageSpeed: number
}
export type EditablePracticeField = Exclude<keyof ShootingPracticeExpandProps, 'zeroingDistance'>
const props = defineProps<
  ShootingPracticeExpandProps & {
    disabled?: boolean
    shotCount?: number
    chartTo?: RouteLocationRaw
  }
>()
const openKeyboardEditor = (event: KeyboardEvent) => {
  const target = event.target as HTMLElement
  if (
    !props.disabled &&
    target.matches('.col[role="button"]') &&
    ['Enter', ' '].includes(event.key)
  ) {
    event.preventDefault()
    target.click()
  }
}
const emit = defineEmits<{
  save: [field: EditablePracticeField, value: string | number]
  import: [session: XeroSession]
}>()
const windDirectionOptions: string[] = getWindDirectionOptions()
</script>

<style scoped lang="sass">
.example-row-equal-width
  .row > div
    padding: 10px 15px
    background: #fff
    border: 1px solid rgba(#999,.2)
    &:focus-visible
      outline: 2px solid #1976d2
      outline-offset: -2px
  .row + .row
    margin-top: 1rem
</style>
