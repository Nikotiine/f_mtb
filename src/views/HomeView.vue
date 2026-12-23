<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useCalibersQuery } from '@/composables/useCaliber.ts'
import { useAppBackVersionQuery } from '@/composables/useApp.ts'
const appVersion = __APP_VERSION__
const { t } = useI18n()
const { data, isSuccess } = useAppBackVersionQuery()
</script>

<template>
  <h1 class="text-center text-primary">{{ t('title') }}</h1>
  <div class="q-pa-md">
    <h4 class="text-h4 mt-2r text-white">
      Version front: <span class="text-primary">{{ appVersion }}</span>
    </h4>
    <h4 class="text-h4 text-white" v-if="isSuccess">
      Version back end: <span class="text-primary">{{ data }}</span>
    </h4>
  </div>
</template>
