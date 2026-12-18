<template>
  <div class="q-pa-md">
    <q-card flat bordered class="my-card" v-if="isSuccess">
      <q-card-section>
        <div class="text-h6 text-primary text-center">Detail du setup</div>
      </q-card-section>

      <q-card-section class="">
        <div class="row">
          <div class="col">
            <span class="text-red text-h6">Arme</span> <br />
            <span class="text-primary">Marque :</span>{{ data?.weapon?.factory?.name }} <br />
            <span class="text-primary">Modele:</span> {{ data?.weapon?.name }} <br />
            <span class="text-primary">Calibre:</span> {{ data?.weapon?.caliber?.name }} <br />
          </div>
          <div class="col">
            <span class="text-orange text-h6">Caracteristique</span> <br />
            Canon :{{ data?.weapon?.barrelLength }} pouces<br />
            Pas de rayure: {{ data?.weapon?.strips }}
          </div>
        </div>
      </q-card-section>

      <q-separator inset />

      <q-card-section class="q-pt-none mt-2r">
        <div class="row">
          <div class="col">
            <span class="text-red text-h6">Optique</span> <br />
            <span class="text-primary">Marque :</span>{{ data?.optic?.factory?.name }}
            <br />
            <span class="text-primary">Modele:</span> {{ data?.optic?.name }}
          </div>
          <div class="col">
            <span class="text-orange text-h6">Caracteristique</span> <br />
            Lunette :{{ data?.optic?.minZoom }} - {{ data?.optic?.minZoom }} X
            {{ data?.optic?.lensDiameter }} <br />
            Plan focal: {{ data?.optic?.focalPlan }}<br />
            Gradution: {{ data?.optic?.opticUnit }} - Valeur du clic {{ data?.optic?.clickValue }}
          </div>
        </div>
      </q-card-section>
      <q-separator inset />
      <q-card-section class="q-pt-none mt-2r" v-if="data">
        <shooting-pratice-hisotry-table-component
          :shooting-practices="data.shootingHPractice"
          :is-loading="isLoading"
          :caliber-id="data.weapon.caliber.id"
          :user-setup-id="numericId"
          :weapon-id="data.weapon.id"
          :user-sub-id="data.userSubId"
        />
      </q-card-section>
    </q-card>
  </div>
</template>
<script setup lang="ts">
import { useUserSetupQueryById } from '@/composables/useUserSetup.ts'
import { computed } from 'vue'
import ShootingPraticeHisotryTableComponent from '@/components/userSetup/ShootingPraticeHisotryTableComponent.vue'

const { id } = defineProps<{
  id: string
}>()
const numericId = computed<number>(() => {
  const parsed = Number.parseInt(id, 10)
  return Number.isNaN(parsed) ? 0 : parsed
})
const { data, isLoading, isError, isSuccess } = useUserSetupQueryById(numericId)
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
