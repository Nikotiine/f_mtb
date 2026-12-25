<template>
  <div class="column">
    <h2 class="q-pa-md text-h5">{{ t('weapon.create') }}</h2>
    <q-banner v-if="isErrorCalibers || isErrorFactories" class="text-negative" role="alert">
      {{ t('weapon.loadError') }}
    </q-banner>
    <q-form class="q-gutter-md full-width" @submit.prevent="onSubmit">
      <q-input
        v-model="name"
        outlined
        :label="t('ammunition.name')"
        :rules="[(value: string) => Boolean(value?.trim()) || t('weapon.required')]"
        aria-required="true"
      />
      <q-select
        v-model="factory"
        outlined
        :label="t('ammunition.factory')"
        :options="factories ?? []"
        option-label="name"
        :loading="isLoadingFactories"
        :disable="isLoadingFactories || isErrorFactories"
        :rules="[(value: FactoryDto | null) => Boolean(value) || t('weapon.required')]"
        aria-required="true"
      />
      <q-select
        v-model="caliber"
        outlined
        :label="t('ammunition.caliber')"
        :options="calibers ?? []"
        option-label="name"
        :loading="isLoadingCalibers"
        :disable="isLoadingCalibers || isErrorCalibers"
        :rules="[(value: CaliberDto | null) => Boolean(value) || t('weapon.required')]"
        aria-required="true"
      />
      <q-input
        v-model="barrelLength"
        outlined
        type="number"
        min="0.01"
        max="99999999.99"
        step="0.01"
        :label="t('weapon.barrelLength')"
        :rules="[(value: string) => validLength(value) || t('weapon.invalidLength')]"
        aria-required="true"
      />
      <q-input
        v-model="strips"
        outlined
        :label="t('weapon.strips')"
        :hint="t('weapon.stripsHint')"
        :rules="[(value: string) => Boolean(value?.trim()) || t('weapon.required')]"
        aria-required="true"
      />
      <div class="row justify-end">
        <q-btn
          type="submit"
          color="primary"
          :label="t('confirm')"
          :loading="create.isPending.value"
        />
      </div>
    </q-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { isAxiosError } from 'axios'
import type { CaliberDto, FactoryDto } from '@/api/Api.ts'
import { useCalibersQuery } from '@/composables/useCaliber.ts'
import { useFactory } from '@/composables/useFactory.ts'
import { useWeaponMutations } from '@/composables/useWeapons.ts'
import { validWeaponLength } from '@/utils/weapon.utils.ts'

const emit = defineEmits<{ success: [] }>()
const { t } = useI18n()
const $q = useQuasar()
const {
  data: calibers,
  isLoading: isLoadingCalibers,
  isError: isErrorCalibers,
} = useCalibersQuery()
const { data: factories, isLoading: isLoadingFactories, isError: isErrorFactories } = useFactory()
const { create } = useWeaponMutations()
const name = ref('')
const strips = ref('')
const barrelLength = ref('')
const factory = ref<FactoryDto | null>(null)
const caliber = ref<CaliberDto | null>(null)
const validLength = validWeaponLength

async function onSubmit() {
  if (
    !factory.value ||
    !caliber.value ||
    !validLength(barrelLength.value) ||
    create.isPending.value
  )
    return
  try {
    await create.mutateAsync({
      name: name.value.trim(),
      strips: strips.value.trim(),
      barrelLength: Number(barrelLength.value),
      factory: { id: factory.value.id },
      caliber: { id: caliber.value.id },
    })
    $q.notify({ type: 'positive', message: t('weapon.createSuccess') })
    emit('success')
  } catch (error) {
    const duplicate = isAxiosError(error) && error.response?.data?.message === 'error.weapon.exist'
    $q.notify({
      type: 'negative',
      message: t(duplicate ? 'weapon.duplicate' : 'weapon.createError'),
    })
  }
}
</script>
