<template>
  <div class="example-row-equal-width mt-2r">
    <div class="row">
      <div class="col">
        {{ t('practice.shootingAt') }} {{ DateFormatter(props.shootingAt, 'short') }}
      </div>
      <div class="col">{{ t('practice.temperature') }} {{ props.temperature }}°</div>
      <div class="col">{{ t('practice.pressure') }} {{ props.pressure }} hPa</div>
    </div>

    <div class="row">
      <div class="col">{{ t('practice.humidity') }} {{ props.humidity }} %</div>
      <div class="col">{{ t('practice.windDirection') }} {{ props.windDirection }}</div>
      <div class="col">{{ t('practice.windSpeed') }}{{ props.windSpeed }} m/s</div>
    </div>
    <div class="row">
      <div class="col">{{ t('practice.notes') }} {{ props.notes }}</div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { DateFormatter } from '@/utils/formatter.utils.ts'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
export interface ShootingPracticeExpandProps {
  pressure: number
  temperature: number
  humidity: number
  windSpeed: number
  windDirection: string
  notes: string
  shootingAt: string
}
const props = defineProps<ShootingPracticeExpandProps>()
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
