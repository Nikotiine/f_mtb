<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useCalibersQuery } from '@/composables/useCaliber.ts'
import { useAppBackVersionQuery } from '@/composables/useApp.ts'
const appVersion = __APP_VERSION__
const { t } = useI18n()
const { data, isSuccess } = useAppBackVersionQuery()
</script>

<template>
  <h1 class="text-h4 text-center page-heading">{{ t('title') }}</h1>
  <div class="q-pa-md">
    <h2 class="text-h5 mt-2r page-heading">Version front : {{ appVersion }}</h2>
    <h2 class="text-h5 page-heading" v-if="isSuccess">Version backend : {{ data }}</h2>
  </div>
</template>
