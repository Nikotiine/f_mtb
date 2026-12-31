<script setup lang="ts">
import { RouterView } from 'vue-router'

import NavigationToolbar from '@/components/navigation/NavigationToolbar.vue'
import NavigationSidebar from '@/components/navigation/NavigationSidebar.vue'
import { useKeycloak } from '@josempgon/vue-keycloak'
import { useQueryClient } from '@tanstack/vue-query'
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppBackVersionQuery } from '@/composables/useApp'
import { useQuasar } from 'quasar'

const { isAuthenticated, userId } = useKeycloak()
const { t } = useI18n()
const { data: backVersion, isSuccess: hasBackVersion } = useAppBackVersionQuery()
const appVersion = __APP_VERSION__
const queryClient = useQueryClient()
const $q = useQuasar()
const mobileMenuOpen = ref(false)
const compactMenu = ref(false)
try {
  compactMenu.value = sessionStorage.getItem('navigation-compact') === 'true'
} catch {
  compactMenu.value = false
}
function toggleMenu() {
  compactMenu.value = !compactMenu.value
  try {
    sessionStorage.setItem('navigation-compact', String(compactMenu.value))
  } catch {
    // The menu still works when browser storage is unavailable.
  }
}
watch(
  () => $q.screen.lt.md,
  (mobile) => {
    if (!mobile) mobileMenuOpen.value = false
  },
)
watch(
  () => (isAuthenticated.value ? userId.value : ''),
  (current, previous) => {
    if (previous && current !== previous) {
      queryClient.removeQueries({ queryKey: ['dashboard', previous] })
    }
  },
)
</script>

<template>
  <div class="app-layout">
    <NavigationToolbar :menu-open="mobileMenuOpen" @open-menu="mobileMenuOpen = true" />
    <div class="page-layout">
      <aside v-if="!$q.screen.lt.md" class="desktop-sidebar">
        <NavigationSidebar :compact="compactMenu" @toggle="toggleMenu" />
      </aside>
      <div class="page-content">
        <main>
          <RouterView />
        </main>
        <footer class="q-pa-md text-center">
          <span>{{ t('version.front') }} : {{ appVersion }}</span>
          <span v-if="hasBackVersion"> · {{ t('version.back') }} : {{ backVersion }}</span>
        </footer>
      </div>
    </div>
    <q-dialog v-model="mobileMenuOpen" position="left" :aria-label="t('navigation.menu')">
      <q-card>
        <NavigationSidebar
          :compact="false"
          mobile
          @navigate="mobileMenuOpen = false"
          @close="mobileMenuOpen = false"
        />
      </q-card>
    </q-dialog>
  </div>
</template>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.page-layout {
  display: flex;
  flex: 1;
}
.desktop-sidebar {
  border-right: 1px solid var(--color-border);
}
.desktop-sidebar > * {
  position: sticky;
  top: 0;
  max-height: 100vh;
  overflow-y: auto;
}
.page-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
main {
  flex: 1;
}
</style>
