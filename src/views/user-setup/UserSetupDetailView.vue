<template>
  <form-drawer-layout :open="drawerOpen" :label="t('practice.formTitle')">
    <div class="q-pa-md">
      <route-breadcrumbs :current-label="isSuccess ? data?.weapon?.name : undefined" />
      <q-card flat bordered class="my-card" v-if="isSuccess">
        <q-card-section>
          <h1 class="text-h6 text-primary text-center">{{ t('setup.detail') }}</h1>
        </q-card-section>

        <q-card-section class="">
          <div class="row">
            <div class="col">
              <h2 class="text-primary text-h6">{{ t('setup.weapon') }}</h2>
              <span class="text-primary">{{ t('setup.detailLabels.brand') }} :</span>
              {{ data?.weapon?.factory?.name }} <br />
              <span class="text-primary">{{ t('setup.detailLabels.model') }} :</span>
              {{ data?.weapon?.name }} <br />
              <span class="text-primary">{{ t('ammunition.caliber') }} :</span>
              {{ data?.weapon?.caliber?.name }} <br />
            </div>
            <div class="col">
              <h2 class="text-primary text-h6">{{ t('setup.detailLabels.characteristics') }}</h2>
              <span class="text-primary"> {{ t('setup.detailLabels.barrel') }}</span> :
              {{ data?.weapon?.barrelLength }} {{ t('setup.detailLabels.inches') }}<br />
              <span class="text-primary"> {{ t('weapon.strips') }} :</span>
              {{ data?.weapon?.strips }}
              <br />
              <span class="text-primary">{{ t('setup.detailLabels.shotsFired') }} : </span>
              <span class="text-negative">{{ data?.totalShots }}</span> <br />
            </div>
          </div>
        </q-card-section>

        <q-separator inset />

        <q-card-section class="q-pt-none mt-2r">
          <div class="row">
            <div class="col">
              <h2 class="text-primary text-h6">{{ t('setup.optic') }}</h2>
              <span class="text-primary">{{ t('setup.detailLabels.brand') }} :</span>
              {{ data?.optic?.factory?.name }}
              <br />
              <span class="text-primary">{{ t('setup.detailLabels.model') }} :</span>
              {{ data?.optic?.name }}
            </div>
            <div class="col">
              <h2 class="text-primary text-h6">{{ t('setup.detailLabels.characteristics') }}</h2>
              <span class="text-primary"> {{ t('setup.detailLabels.scope') }}</span> :
              {{ data?.optic?.minZoom }} - {{ data?.optic?.minZoom }} X
              {{ data?.optic?.lensDiameter }} <br />
              <span class="text-primary"> {{ t('setup.detailLabels.focalPlane') }}</span> :
              {{ data?.optic?.focalPlan }}<br />
              <span class="text-primary">{{ t('setup.detailLabels.graduation') }}</span> :
              {{ data?.optic?.opticUnit }} - {{ t('setup.detailLabels.clickValue') }}
              {{ data?.optic?.clickValue }}
            </div>
          </div>
        </q-card-section>
        <q-separator inset />
        <q-card-section class="q-pt-none mt-2r" v-if="data">
          <shooting-pratice-hisotry-table-component
            :shooting-practices="data.shootingHPractice"
            :is-loading="isLoading"
            @add="openDrawer"
          />
        </q-card-section>
      </q-card>
    </div>
    <template #drawer>
      <div ref="drawerContent">
        <shooting-practice-form
          v-if="drawerOpen && data"
          ref="practiceForm"
          :caliber-id="data.weapon.caliber.id"
          :user-setup-id="numericId"
          :weapon-id="data.weapon.id"
          :user-sub-id="data.userSubId"
          @on-submit-success="closeDrawer"
          @close="closeDrawer"
        />
      </div>
    </template>
  </form-drawer-layout>
</template>
<script setup lang="ts">
import { useUserSetupQueryById } from '@/composables/useUserSetup.ts'
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import FormDrawerLayout from '@/components/layout/FormDrawerLayout.vue'
import RouteBreadcrumbs from '@/components/navigation/RouteBreadcrumbs.vue'
import ShootingPraticeHisotryTableComponent from '@/components/userSetup/ShootingPraticeHisotryTableComponent.vue'
import ShootingPracticeForm from '@/views/ShootingPratice/ShootingPracticeForm.vue'

const { t } = useI18n()
const { id } = defineProps<{
  id: string
}>()
const numericId = computed<number>(() => {
  const parsed = Number.parseInt(id, 10)
  return Number.isNaN(parsed) ? 0 : parsed
})
const { data, isLoading, isSuccess } = useUserSetupQueryById(numericId)
const drawerOpen = ref(false)
const practiceForm = ref<InstanceType<typeof ShootingPracticeForm> | null>(null)
const drawerContent = ref<HTMLElement | null>(null)
let opener: HTMLElement | null = null

async function openDrawer(event: Event) {
  opener = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
  drawerOpen.value = true
  await nextTick()
  drawerContent.value?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true })
}

async function closeDrawer() {
  drawerOpen.value = false
  await nextTick()
  opener?.focus({ preventScroll: true })
}

async function confirmNavigation() {
  return !drawerOpen.value || !practiceForm.value || (await practiceForm.value.confirmDiscard())
}
onBeforeRouteLeave(confirmNavigation)
onBeforeRouteUpdate((to, from) => (to.params.id === from.params.id ? true : confirmNavigation()))
watch(
  () => id,
  () => {
    if (drawerOpen.value) void closeDrawer()
  },
)
</script>

<style scoped lang="sass">
.example-row-equal-width
  .row > div
    padding: 10px 15px
    background: rgba(#999,.15)
    border: 1px solid rgba(#999,.2)
  .row + .row
    margin-top: 1rem
</style>
