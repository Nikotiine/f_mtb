<template>
  <div class="flex bg-white justify-center">
    <div class="q-pa-md q-gutter-sm">
      <q-btn
        color="primary"
        :outline="activeBtn !== 'optic'"
        :aria-pressed="activeBtn === 'optic'"
        label="MOA / MRAD"
        @click="onClickAction('optic')"
      />
    </div>
    <div class="q-pa-md q-gutter-sm">
      <q-btn
        color="primary"
        :outline="activeBtn !== 'weight'"
        :aria-pressed="activeBtn === 'weight'"
        label="Grain / Gramme"
        @click="onClickAction('weight')"
      />
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'

export type ChoiceButtonEmit = 'optic' | 'weight' | 'distance'
const activeBtn = ref<ChoiceButtonEmit>('optic')
const emit = defineEmits<{
  (e: 'onClickAction', action: ChoiceButtonEmit): void
}>()
const onClickAction = (action: ChoiceButtonEmit): void => {
  activeBtn.value = action
  emit('onClickAction', action)
}
</script>
<style scoped></style>
