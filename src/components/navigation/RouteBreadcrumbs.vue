<template>
  <nav v-if="breadcrumbs.length" :aria-label="t('navigation.breadcrumb')">
    <q-breadcrumbs class="q-mb-md" active-color="breadcrumb-link">
      <q-breadcrumbs-el
        v-for="(breadcrumb, index) in breadcrumbs"
        :key="index"
        :label="
          index === breadcrumbs.length - 1 && currentLabel ? currentLabel : t(breadcrumb.label)
        "
        :icon="breadcrumb.icon"
        :to="
          index === breadcrumbs.length - 1
            ? undefined
            : typeof breadcrumb.to === 'function'
              ? breadcrumb.to(route)
              : breadcrumb.to
        "
        :aria-current="index === breadcrumbs.length - 1 ? 'page' : undefined"
      />
    </q-breadcrumbs>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

defineProps<{ currentLabel?: string }>()

const route = useRoute()
const { t } = useI18n()
const breadcrumbs = computed(() => route.meta.breadcrumbs ?? [])
</script>

<style scoped>
nav {
  color: var(--color-heading);
}

:deep(.text-breadcrumb-link) {
  color: var(--q-primary);
}

@media (prefers-color-scheme: dark) {
  :deep(.text-breadcrumb-link) {
    color: #64b5f6;
  }
}
</style>
