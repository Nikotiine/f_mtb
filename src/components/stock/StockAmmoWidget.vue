<script setup lang="ts">
import { ref } from 'vue'
export interface StockAmmoWidgetProps {
  title: string
  total: number
  top1: string
  top2: string
  top3: string
  expandedText: string
}
const props = defineProps<{
  title: string
  total: number
  top1: string
  top2: string
  top3: string
  expandedText: string
}>()
const expanded = ref(false)
</script>

<template>
  <div class="mt-2r">
    <q-card class="my-card" flat bordered>
      <q-card-section>
        <div class="text-overline text-orange-9 text-center">{{ props.title }}</div>
        <div class="text-h5 q-mt-sm q-mb-xs text-primary text-center">{{ props.total }}</div>
        <div class="text-caption border-blue-2">
          {{ props.top1 }} <br />
          {{ props.top2 }} <br />
          {{ props.top3 }} <br />
        </div>
      </q-card-section>

      <q-card-actions>
        <q-btn flat color="primary" label="Share" />
        <q-btn flat color="secondary" label="Book" />

        <q-space />

        <q-btn
          color="grey"
          round
          flat
          dense
          :icon="expanded ? 'keyboard_arrow_up' : 'keyboard_arrow_down'"
          @click="expanded = !expanded"
        />
      </q-card-actions>

      <q-slide-transition>
        <div v-show="expanded">
          <q-separator />
          <q-card-section class="text-subtitle2">
            {{ props.expandedText }}
          </q-card-section>
        </div>
      </q-slide-transition>
    </q-card>
  </div>
</template>

<style scoped></style>
