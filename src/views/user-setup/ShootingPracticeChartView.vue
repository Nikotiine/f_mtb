<template>
  <div class="q-pa-md m-2r">
    <route-breadcrumbs
      :label-overrides="{ 'setup.detail': isSuccess ? data?.weapon?.name : undefined }"
    />
    <q-card flat bordered>
      <q-card-section>
        <h1 class="text-h5 text-primary q-my-none">{{ t('practice.speedChart') }}</h1>
        <p v-if="practice" class="text-subtitle2 q-mb-none q-mt-sm">
          {{ practice.range }} — {{ shootingAtLabel }}
        </p>
        <div v-if="practice" class="row q-col-gutter-x-lg text-subtitle2 session-ammunition">
          <span>{{ t('practice.chartAmmunition', { ammunition: ammunitionLabel }) }}</span>
          <span>
            {{ t('practice.standardDeviation') }} : {{ practice.standardDeviation }} m/s
          </span>
        </div>
      </q-card-section>
      <q-separator />
      <q-card-section>
        <div v-if="isLoading" role="status">{{ t('practice.chartSessionLoading') }}</div>
        <div v-else-if="isError" role="alert">
          {{ t('practice.chartSessionError') }}
          <q-btn flat color="primary" :label="t('practice.chartRetry')" @click="refetch()" />
        </div>
        <div v-else-if="!practice" role="alert">
          {{ t('practice.chartSessionUnavailable') }}
        </div>
        <shot-speed-chart
          v-else
          :key="practice.id"
          :practice-id="practice.id"
          :average-speed="practice.averageSpeed"
          :standard-deviation="practice.standardDeviation"
        />
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useUserSetupQueryById } from '@/composables/useUserSetup.ts'
import RouteBreadcrumbs from '@/components/navigation/RouteBreadcrumbs.vue'
import ShotSpeedChart from '@/components/userSetup/ShotSpeedChart.vue'

const props = defineProps<{ id: string; practiceId: string }>()
const { t, locale } = useI18n()
const setupId = computed(() => {
  const id = Number(props.id)
  return Number.isSafeInteger(id) && id > 0 ? id : 0
})
const practiceId = computed(() => {
  const id = Number(props.practiceId)
  return Number.isSafeInteger(id) && id > 0 ? id : 0
})
const { data, isLoading, isError, isSuccess, refetch } = useUserSetupQueryById(setupId)
const practice = computed(() =>
  data.value?.shootingHPractice?.find((item) => item.id === practiceId.value),
)
const ammunitionLabel = computed(() => {
  const { ammunitionFactory, ammunitionName, ammunitionWeight } = practice.value ?? {}
  return [ammunitionFactory, ammunitionName, ammunitionWeight && `${ammunitionWeight} gr`]
    .filter(Boolean)
    .join(' / ')
})
const shootingAtLabel = computed(() =>
  practice.value
    ? new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeStyle: 'short' }).format(
        new Date(practice.value.shootingAt),
      )
    : '',
)
</script>
