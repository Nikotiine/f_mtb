<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useCalibersQuery } from '@/composables/useCaliber.ts'

const { t } = useI18n()
</script>

<template>
  <h1 class="text-center text-primary">{{ t('title') }}</h1>
</template>
