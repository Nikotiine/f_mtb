<template>
  <div class="bg-white flex flex-center col-auto">
    <h3 class="q-pa-md">{{ t('setup.create') }}</h3>
    <q-form ref="formRef" @submit.prevent="onSubmit" @reset="onReset" class="q-gutter-md">
      <q-select
        v-model="selectedWeapon"
        :options="weapons"
        option-label="name"
        option-value="id"
        label-slot
        :loading="isLoadingWeapons"
        :disable="isLoadingWeapons || isErrorWeapons"
        outlined
        clearable
        :rules="[(val) => Boolean(val) || 'Veuillez sélectionner une arme']"
      >
        <template #label>
          {{ t('setup.weapon') }} <span class="text-weight-bold text-red-10">*</span>
        </template>
      </q-select>

      <q-select
        v-model="selectedOptic"
        :options="optics"
        label-slot
        option-label="name"
        option-value="id"
        :loading="isLoadingOptics"
        :disable="isLoadingOptics || isErrorOptics"
        outlined
        clearable
        :rules="[(val) => Boolean(val) || 'Veuillez sélectionner une manufacture']"
      >
        <template #label>
          {{ t('setup.factory') }} <span class="text-weight-bold text-red-10">*</span>
        </template>
      </q-select>

      <div class="row q-gutter-md justify-end mb-2r">
        <q-btn :label="t('reset')" type="reset" color="grey-7" flat />
        <q-btn :label="t('confirm')" type="submit" color="primary" unelevated />
      </div>
    </q-form>
  </div>
</template>
<script setup lang="ts">
import type { QForm } from 'quasar'
import { ref } from 'vue'
import type { OpticDto, UserSetupCreateDto, WeaponDto } from '@/api/Api.ts'
import { useWeaponsQuery } from '@/composables/useWeapons.ts'
import { useOpticsQuery } from '@/composables/useOptics.ts'
import { useUserSetupMutation } from '@/composables/useUserSetup.ts'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const formRef = ref<QForm | null>(null)
const selectedWeapon = ref<WeaponDto | null>(null)
const selectedOptic = ref<OpticDto | null>(null)
const { data: weapons, isLoading: isLoadingWeapons, isError: isErrorWeapons } = useWeaponsQuery()
const { data: optics, isLoading: isLoadingOptics, isError: isErrorOptics } = useOpticsQuery()
const { mutate } = useUserSetupMutation()
const emit = defineEmits<{
  (e: 'onSubmitSuccess', val: boolean): boolean
}>()
async function onSubmit() {
  if (!selectedWeapon.value) {
    return
  }

  const payload: UserSetupCreateDto = {
    weapon: selectedWeapon.value,
    optic: selectedOptic.value ?? undefined,
  }

  mutate(payload, {
    onSuccess: (data) => {
      emit('onSubmitSuccess', true)
      onReset()
    },
    onError: (error) => {
      console.error('Error creating ammunition:', error)
      // Handle error (e.g., show a notification)
    },
  })
}

function onReset() {
  selectedWeapon.value = null
  selectedOptic.value = null
  formRef.value?.resetValidation()
}
</script>

<style scoped></style>
