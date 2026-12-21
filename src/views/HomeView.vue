<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useCalibersQuery } from '@/composables/useCaliber.ts'

const { t } = useI18n()
</script>

<template>
  <h1 class="text-center text-primary">{{ t('title') }}</h1>
  <h4 class="text-h4">Version front : 0.1.0</h4>
  <h4 class="text-h4">Version back : 0.1.0</h4>
</template>
