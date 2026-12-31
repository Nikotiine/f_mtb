<script setup lang="ts">
import { useI18n } from 'vue-i18n'

defineProps<{ compact: boolean; mobile?: boolean }>()
defineEmits<{ navigate: []; toggle: []; close: [] }>()
const { t } = useI18n()
const items = [
  { key: 'home', icon: 'home', route: 'home' },
  { key: 'convert', icon: 'swap_horiz', route: 'convert' },
  { key: 'calculation', icon: 'show_chart', route: null },
  { key: 'ammunition', icon: 'category', route: 'ammunitions' },
  { key: 'weapons', icon: 'build', route: 'weapons' },
  { key: 'optic', icon: 'visibility', route: 'optics' },
  { key: 'stock', icon: 'inventory_2', route: 'stocks' },
  { key: 'setups', icon: 'tune', route: 'setups' },
] as const
</script>

<template>
  <div class="sidebar" :class="{ compact }">
    <div class="sidebar-header">
      <span v-if="!compact" class="sidebar-title">{{ t('navigation.menu') }}</span>
      <q-btn
        v-if="mobile"
        flat
        round
        icon="close"
        :aria-label="t('navigation.closeMenu')"
        @click="$emit('close')"
      />
      <q-btn
        v-else
        flat
        round
        :icon="compact ? 'chevron_right' : 'chevron_left'"
        :aria-label="t(compact ? 'navigation.expandMenu' : 'navigation.collapseMenu')"
        :aria-expanded="!compact"
        @click="$emit('toggle')"
      >
        <q-tooltip>{{
          t(compact ? 'navigation.expandMenu' : 'navigation.collapseMenu')
        }}</q-tooltip>
      </q-btn>
    </div>
    <nav :aria-label="t('navigation.menu')">
      <q-list>
        <template v-for="item in items" :key="item.key">
          <q-item
            v-if="item.route"
            clickable
            :to="{ name: item.route }"
            :aria-label="t(`navigation.${item.key}`)"
            @click="$emit('navigate')"
          >
            <q-item-section avatar>
              <q-icon :name="item.icon" aria-hidden="true" />
            </q-item-section>
            <q-item-section v-if="!compact">{{ t(`navigation.${item.key}`) }}</q-item-section>
            <q-tooltip v-if="compact" anchor="center right" self="center left">
              {{ t(`navigation.${item.key}`) }}
            </q-tooltip>
          </q-item>
          <div
            v-else
            class="q-item q-item-type row no-wrap unavailable"
            role="link"
            aria-disabled="true"
            tabindex="0"
            :aria-label="`${t('navigation.calculation')} (${t('home.comingSoon')})`"
          >
            <q-item-section avatar>
              <q-icon :name="item.icon" aria-hidden="true" />
            </q-item-section>
            <q-item-section v-if="!compact">
              {{ t('navigation.calculation') }} ({{ t('home.comingSoon') }})
            </q-item-section>
            <q-tooltip v-if="compact" anchor="center right" self="center left">
              {{ t('navigation.calculation') }} ({{ t('home.comingSoon') }})
            </q-tooltip>
          </div>
        </template>
      </q-list>
    </nav>
  </div>
</template>

<style scoped>
.sidebar {
  width: 250px;
  max-width: 90vw;
}
.sidebar.compact {
  width: 64px;
}
.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 56px;
  padding: 0 8px 0 16px;
}
.compact .sidebar-header {
  justify-content: center;
  padding: 0;
}
.sidebar-title {
  font-weight: 600;
}
.q-item {
  min-height: 48px;
}
.compact .q-item {
  justify-content: center;
  padding: 8px;
}
.compact .q-item__section--avatar {
  min-width: 0;
  padding-right: 0;
}
.unavailable {
  opacity: 0.7;
  cursor: not-allowed;
}
</style>
