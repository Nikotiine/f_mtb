<template>
  <div class="flex bg-white justify-center">
    <div class="q-pa-md" style="max-width: 400px">
      <q-input v-model="input" :label="type" hint="Convert GRAMME to GRAIN" type="number" />
    </div>
    <div class="q-pa-md q-gutter-sm">
      <q-btn
        color="primary"
        icon="switch_left"
        :aria-label="t('converter.swap')"
        @click="onSwitch()"
      />
    </div>
    <div class="q-pa-md" style="max-width: 400px">
      <q-input v-model="result" :label="resultLabel" type="number" readonly />
    </div>
  </div>
</template>
<script setup lang="ts">
import { ballisticConversionService } from '@/services/ballistic-conversion.service.ts'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
type WeightSwitches = 'GRAIN' | 'GRAMME'
const type = ref<WeightSwitches>('GRAIN')
const input = ref(0)
const result = computed(() => {
  if (type.value === 'GRAIN') {
    return ballisticConversionService.grainToGramme(input.value)
  } else {
    return ballisticConversionService.grammeToGrain(input.value)
  }
})
const resultLabel = computed(() => {
  return type.value === 'GRAIN' ? 'GRAMME' : 'GRAIN'
})
const onSwitch = () => {
  type.value = type.value === 'GRAIN' ? 'GRAMME' : 'GRAIN'
}
</script>

<style scoped></style>
