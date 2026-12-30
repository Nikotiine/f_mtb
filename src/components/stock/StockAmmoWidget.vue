<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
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
const { t } = useI18n()
const expanded = ref(false)
const totalTextColor = computed(() => {
  if (props.total > 1000) {
    return 'text-primary'
  } else if (props.total > 500) {
    return 'text-green-9'
  } else if (props.total > 200) {
    return 'text-deep-orange-10'
  } else {
    return 'text-red-9'
  }
})
</script>

<template>
  <div class="mt-2r">
    <q-card class="my-card" flat bordered>
      <q-card-section>
        <div class="text-h5 q-mt-sm q-mb-xs text-center">{{ props.title }}</div>
        <div class="text-h5 q-mt-sm q-mb-xs" :class="totalTextColor">
          {{ props.total }}
        </div>
        <div class="text-caption border-blue-2">
          {{ props.top1 }} <br />
          {{ props.top2 }} <br />
          {{ props.top3 }} <br />
        </div>
      </q-card-section>

      <q-card-actions>
        <q-space />

        <q-btn
          color="grey-7"
          round
          flat
          dense
          :icon="expanded ? 'keyboard_arrow_up' : 'keyboard_arrow_down'"
          :aria-label="t(expanded ? 'hideDetails' : 'showDetails', { name: props.title })"
          :aria-expanded="expanded"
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
