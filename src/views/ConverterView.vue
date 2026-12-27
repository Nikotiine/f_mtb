<template>
  <div class="q-pa-md q-pb-none">
    <route-breadcrumbs />
  </div>
  <h1 class="text-h4 text-center page-heading">{{ t('converter.title') }}</h1>
  <div class="q-pa-md">
    <ConverterChoiceButtonComponent @on-click-action="onChooseConverter" />
    <UnitConverterComponent v-if="initialConverter === 'optic'" />
    <WeightConverterComponent v-if="initialConverter === 'weight'" />
  </div>
</template>
<script setup lang="ts">
import RouteBreadcrumbs from '@/components/navigation/RouteBreadcrumbs.vue'
import { useI18n } from 'vue-i18n'
import UnitConverterComponent from '@/components/converter/UnitConverterComponent.vue'
import ConverterChoiceButtonComponent, {
  type ChoiceButtonEmit,
} from '@/components/converter/ConverterChoiceButtonComponent.vue'
import { type Ref, ref } from 'vue'
import WeightConverterComponent from '@/components/converter/WeightConverterComponent.vue'

const { t } = useI18n()
const initialConverter: Ref<ChoiceButtonEmit> = ref('optic')
const onChooseConverter = (choice: ChoiceButtonEmit) => {
  initialConverter.value = choice
}
</script>

<style scoped></style>
