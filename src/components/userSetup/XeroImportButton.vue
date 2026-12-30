<template>
  <q-btn
    outline
    color="primary"
    icon="upload_file"
    :label="t('practice.importCsv')"
    :disable="disabled"
    @click="input?.click()"
  />
  <input ref="input" type="file" accept=".csv,text/csv" hidden @change="onChange" />
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { parseXeroCsv, XeroCsvError, type XeroSession } from '@/utils/xeroCsv.utils.ts'

defineProps<{ disabled?: boolean }>()
const emit = defineEmits<{ imported: [session: XeroSession] }>()
const { t } = useI18n()
const $q = useQuasar()
const input = ref<HTMLInputElement>()

async function onChange() {
  const file = input.value?.files?.[0]
  if (!file) return
  // permet de resélectionner le même fichier
  input.value!.value = ''
  let session: XeroSession
  try {
    if (file.size > 1_000_000) throw new XeroCsvError('invalid')
    session = parseXeroCsv(await file.text())
  } catch (error) {
    const unit = error instanceof XeroCsvError && error.reason === 'unit'
    $q.notify({
      type: 'negative',
      message: t(unit ? 'practice.importUnitError' : 'practice.importInvalid'),
    })
    return
  }
  emit('imported', session)
}
</script>
