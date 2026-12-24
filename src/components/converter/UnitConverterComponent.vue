<template>
  <div class="flex bg-white justify-center">
    <div class="q-pa-md" style="max-width: 400px">
      <q-input v-model="inputMoa" :label="type" hint="Convert MOA to MDRAD" type="number" />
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
type Switches = 'MOA' | 'MRAD'
const type = ref<Switches>('MOA')
const inputMoa = ref(0)
const result = computed(() => {
  if (type.value === 'MOA') {
    return ballisticConversionService.moaToMrad(inputMoa.value)
  } else {
    return ballisticConversionService.mradToMoa(inputMoa.value)
  }
})
const resultLabel = computed(() => {
  return type.value === 'MOA' ? 'MRAD' : 'MOA'
})
const onSwitch = () => {
  type.value = type.value === 'MOA' ? 'MRAD' : 'MOA'
}
</script>
<style scoped></style>
