<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ApiService } from '@/api/Api.ts'
import axiosInstance from '../../axios.interceptor.ts'
import { useApiStore } from '@/stores/api.ts'
const { t } = useI18n()
const toto = () => {
  useApiStore().api.api.appControllerGetHello()
}
</script>

<template>
  <h1>{{ t('title') }}</h1>
  <q-btn flat round dense icon="login" @click="toto()">
    <q-tooltip> {{ t('navigation.login') }} </q-tooltip>
  </q-btn>
</template>
