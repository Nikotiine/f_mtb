<template>
  <header class="q-pa-md">
    <q-toolbar class="bg-primary">
      <q-btn
        v-if="$q.screen.lt.md"
        flat
        round
        dense
        icon="menu"
        class="q-mr-sm"
        :aria-label="t('navigation.openMenu')"
        :aria-expanded="menuOpen"
        aria-haspopup="dialog"
        @click="$emit('open-menu')"
      />
      <q-avatar>
        <img src="https://cdn.quasar.dev/logo-v2/svg/logo-mono-white.svg" alt="" />
      </q-avatar>
      <q-toolbar-title>{{ t('navigation.title') }}</q-toolbar-title>

      <q-btn
        flat
        round
        dense
        :icon="$q.dark.isActive ? 'light_mode' : 'dark_mode'"
        :aria-label="themeLabel"
        data-test="theme-toggle"
        @click="toggleTheme"
      >
        <q-tooltip>{{ themeLabel }}</q-tooltip>
      </q-btn>
      <q-btn
        v-if="!isAuthenticated"
        flat
        round
        dense
        icon="login"
        :aria-label="t('navigation.login')"
        @click="keycloak?.login()"
      >
        <q-tooltip>{{ t('navigation.login') }}</q-tooltip>
      </q-btn>
      <q-btn
        v-else
        flat
        round
        dense
        icon="logout"
        :aria-label="t('navigation.logout')"
        @click="keycloak?.logout()"
      >
        <q-tooltip>{{ t('navigation.logout') }}</q-tooltip>
      </q-btn>
    </q-toolbar>
  </header>
</template>

<script setup lang="ts">
import { useKeycloak } from '@josempgon/vue-keycloak'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { computed } from 'vue'
import { toggleTheme } from '@/utils/theme'

defineProps<{ menuOpen: boolean }>()
defineEmits<{ 'open-menu': [] }>()
const { isAuthenticated, keycloak } = useKeycloak()
const { t } = useI18n()
const $q = useQuasar()
const themeLabel = computed(() =>
  t($q.dark.isActive ? 'navigation.lightTheme' : 'navigation.darkTheme'),
)
</script>
