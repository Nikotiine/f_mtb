<script setup lang="ts">
import { RouterView } from 'vue-router'

import NavigationToolbar from '@/components/navigation/NavigationToolbar.vue'
</script>

<template>
  <NavigationToolbar />
  <body>
    <RouterView />
  </body>
</template>

<style scoped></style>
