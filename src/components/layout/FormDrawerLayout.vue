<template>
  <q-layout
    ref="layout"
    view="hhh lpR fff"
    :class="{ 'drawer-open': open }"
    :style="{ '--drawer-top': `${drawerTop}px` }"
  >
    <q-drawer
      :model-value="open"
      side="right"
      behavior="desktop"
      :width="drawerWidth"
      :aria-label="label"
      role="complementary"
      bordered
      no-swipe-open
      no-swipe-close
    >
      <slot name="drawer" />
    </q-drawer>
    <q-page-container>
      <div v-show="!open || !isMobile">
        <slot />
      </div>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { useQuasar } from 'quasar'
import type { QLayout } from 'quasar'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

defineProps<{ open: boolean; label: string }>()
const $q = useQuasar()
const layout = ref<QLayout | null>(null)
const drawerTop = ref(0)
const isMobile = computed(() => $q.screen.width < 1024)
const drawerWidth = computed(() =>
  isMobile.value ? $q.screen.width : Math.min(700, Math.floor($q.screen.width / 2)),
)

function updateDrawerTop() {
  const element = layout.value?.$el as HTMLElement | undefined
  drawerTop.value = Math.max(0, element?.getBoundingClientRect().top ?? 0)
}

onMounted(() => {
  updateDrawerTop()
  window.addEventListener('scroll', updateDrawerTop, { passive: true })
  window.addEventListener('resize', updateDrawerTop)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateDrawerTop)
  window.removeEventListener('resize', updateDrawerTop)
})
</script>

<style scoped>
:deep(.q-drawer--right) {
  top: var(--drawer-top);
  right: 16px;
  margin-top: 3.3rem;
}

/* Le drawer s'arrête au bord droit de la navbar : la zone de gauche recule d'autant et le touche. */
.drawer-open :deep(.q-page-container) {
  margin-right: 16px;
}

.drawer-open :deep(.q-page-container > div > *) {
  padding-right: 0 !important;
}

/* En petit écran, le drawer prend toute la largeur de la navbar, barre de défilement déduite. */
@media (max-width: 1023px) {
  :deep(.q-drawer--right) {
    width: calc(100% - 32px) !important;
  }
}
</style>
