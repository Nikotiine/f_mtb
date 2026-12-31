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
              <br />
              <span class="text-primary">{{ t('setup.zeroingDistance') }} :</span>
              <q-btn
                flat
                no-caps
                :label="`${data?.zeroingDistance} m`"
                :disable="isUpdatingZeroingDistance"
                :aria-label="t('setup.updateZeroingDistance')"
              >
                <q-popup-edit
                  :model-value="data?.zeroingDistance"
                  buttons
                  :label-cancel="t('cancel')"
                  :label-set="t('validate')"
                  @save="saveZeroingDistance"
                  v-slot="scope"
                >
                  <q-input
                    v-model.number="scope.value"
                    type="number"
                    min="1"
                    step="1"
                    :aria-label="t('setup.zeroingDistance')"
                  />
                </q-popup-edit>
              </q-btn>
            </div>
            <div class="col">
              <h2 class="text-primary text-h6">{{ t('setup.detailLabels.characteristics') }}</h2>
              <span class="text-primary"> {{ t('setup.detailLabels.scope') }}</span> :
              {{ data?.optic?.minZoom }} - {{ data?.optic?.maxZoom }} X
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
            :setup-id="numericId"
            :open-practice-id="Number(practice) || undefined"
            :stock-id="Number(stock) || undefined"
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
          :zeroing-distance="data.zeroingDistance"
          @on-submit-success="closeDrawer"
          @close="closeDrawer"
        />
      </div>
    </template>
  </form-drawer-layout>
</template>
<script setup lang="ts">
import {
  useUpdateSetupZeroingDistanceMutation,
  useUserSetupQueryById,
} from '@/composables/useUserSetup.ts'
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import FormDrawerLayout from '@/components/layout/FormDrawerLayout.vue'
import RouteBreadcrumbs from '@/components/navigation/RouteBreadcrumbs.vue'
import ShootingPraticeHisotryTableComponent from '@/components/userSetup/ShootingPraticeHisotryTableComponent.vue'
import ShootingPracticeForm from '@/views/ShootingPratice/ShootingPracticeForm.vue'

const { t } = useI18n()
const $q = useQuasar()
const { id } = defineProps<{
  id: string
  practice?: string
  stock?: string
}>()
const numericId = computed<number>(() => {
  const parsed = Number.parseInt(id, 10)
  return Number.isNaN(parsed) ? 0 : parsed
})
const { data, isLoading, isSuccess } = useUserSetupQueryById(numericId)
const { mutateAsync: updateZeroingDistance, isPending: isUpdatingZeroingDistance } =
  useUpdateSetupZeroingDistanceMutation()
const drawerOpen = ref(false)
const practiceForm = ref<InstanceType<typeof ShootingPracticeForm> | null>(null)
const drawerContent = ref<HTMLElement | null>(null)
let opener: HTMLElement | null = null

async function saveZeroingDistance(input: number | string) {
  const zeroingDistance = Number(input)
  if (!Number.isInteger(zeroingDistance) || zeroingDistance < 1 || zeroingDistance > 2147483647) {
    $q.notify({ type: 'negative', message: t('setup.zeroingDistanceInvalid') })
    return
  }
  try {
    await updateZeroingDistance({ id: numericId.value, zeroingDistance })
  } catch {
    $q.notify({ type: 'negative', message: t('setup.zeroingDistanceError') })
  }
}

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
