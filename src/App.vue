<script setup lang="ts">
import { RouterView } from 'vue-router'

import NavigationToolbar from '@/components/navigation/NavigationToolbar.vue'
</script>

<template>
  <NavigationToolbar />
  <main>
    <RouterView />
  </main>
</template>

<style scoped></style>
