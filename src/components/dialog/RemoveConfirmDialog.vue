<template>
  <q-card>
    <q-card-section class="row items-center">
      <q-avatar icon="priority_high" color="negative" text-color="white" />
      <span class="q-ml-sm">{{ t(props.message) }}</span>
    </q-card-section>

    <q-card-actions align="right">
      <q-btn flat :label="t('cancel')" color="secondary" v-close-popup />
      <q-btn flat :label="t('confirm')" color="primary" v-close-popup @click="confirm" />
    </q-card-actions>
  </q-card>
</template>
<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const emit = defineEmits<{
  (e: 'onConfirm', val: boolean): boolean
}>()
const confirm = () => {
  emit('onConfirm', true)
}
const props = defineProps<{
  message: string
}>()
</script>

<style scoped></style>
