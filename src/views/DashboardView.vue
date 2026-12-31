<template>
  <div class="q-pa-md dashboard">
    <div class="row items-center justify-between q-gutter-md q-mb-md">
      <h1 class="text-h4 q-my-none">
        {{ username ? t('dashboard.welcomeUser', { name: username }) : t('dashboard.welcome') }}
      </h1>
      <q-select
        v-model="period"
        :options="periodOptions"
        :label="t('dashboard.period')"
        emit-value
        map-options
        outlined
        dense
        class="period"
      />
    </div>

    <div v-if="isPending" role="status">{{ t('dashboard.loading') }}</div>
    <div v-else-if="isError" role="alert">
      {{ t('dashboard.error') }}
      <q-btn flat color="primary" :label="t('dashboard.retry')" @click="refetch()" />
    </div>
    <template v-else-if="data">
      <div class="row q-col-gutter-md">
        <div v-for="group in rankGroups" :key="group.key" class="col-12 col-sm-6 col-lg-4">
          <q-card flat bordered class="full-height">
            <q-card-section>
              <h2 class="text-h6 text-primary q-my-none">{{ t(`dashboard.${group.key}`) }}</h2>
              <p v-if="!group.rows.length" class="q-mt-sm">{{ t('dashboard.empty') }}</p>
              <ol v-else class="q-pl-md">
                <li v-for="item in group.rows" :key="`${item.id}-${item.name}`" class="q-mb-sm">
                  <router-link
                    v-if="group.key === 'setups'"
                    :to="{ name: 'setup-detail', params: { id: item.id } }"
                    >{{ item.name }}</router-link
                  >
                  <span v-else>{{ item.name }}</span>
                  <span>
                    —
                    {{
                      t(
                        group.key === 'ammunition'
                          ? 'dashboard.roundsCount'
                          : 'dashboard.sessionCount',
                        {
                          count: item.count,
                        },
                      )
                    }}
                  </span>
                </li>
              </ol>
            </q-card-section>
          </q-card>
        </div>
      </div>
      <div class="row q-col-gutter-md q-mt-none">
        <div v-for="group in bestGroups" :key="group.key" class="col-12 col-sm-6">
          <q-card flat bordered class="full-height">
            <q-card-section>
              <h2 class="text-h6 text-primary q-my-none">{{ t(`dashboard.${group.key}`) }}</h2>
              <p v-if="!group.rows.length" class="q-mt-sm">{{ t('dashboard.noMeasurements') }}</p>
              <ol v-else class="q-pl-md">
                <li v-for="item in group.rows" :key="item.id" class="q-mb-sm">
                  <router-link
                    :to="{
                      name: 'setup-detail',
                      params: { id: item.setupId },
                      query: { practice: item.id },
                    }"
                    >{{ item.name }} — {{ item.range }} —
                    {{ formatDate(item.shootingAt) }}</router-link
                  >
                  <strong> : {{ item.value }} m/s</strong>
                </li>
              </ol>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <q-card flat bordered class="q-mt-md">
        <q-card-section>
          <h2 class="text-h6 text-primary q-my-none">{{ t('dashboard.stock') }}</h2>
          <p v-if="!data.stock.length" class="q-mt-sm">{{ t('dashboard.emptyStock') }}</p>
          <template v-else>
            <dashboard-stock-chart :stock="data.stock" />
            <ul class="q-pl-md">
              <li v-for="caliber in data.stock" :key="caliber.id">
                <router-link
                  :to="{ name: 'stocks', query: caliber.name ? { caliber: caliber.name } : {} }"
                >
                  {{ caliber.name || t('dashboard.unknownCaliber') }}
                </router-link>
                :
                <span :class="stockTotalTextColor(caliber.quantity)">{{ caliber.quantity }}</span>
                <q-btn
                  v-if="caliber.details.length"
                  outline
                  dense
                  no-caps
                  color="primary"
                  class="q-ml-sm q-my-xs"
                  :label="t('dashboard.stockDetails')"
                  :aria-label="
                    t('dashboard.stockDetailsButtonFor', {
                      caliber: caliber.name || t('dashboard.unknownCaliber'),
                    })
                  "
                  @click="openStockDetails(caliber.id)"
                />
              </li>
            </ul>
          </template>
        </q-card-section>
      </q-card>

      <q-dialog v-model="stockDetailsOpen" :aria-label="stockDetailsTitle">
        <q-card style="width: 700px; max-width: calc(100vw - 48px)">
          <q-card-section class="row items-center justify-between">
            <h2 class="text-h6 text-primary q-my-none">{{ stockDetailsTitle }}</h2>
            <q-btn
              flat
              round
              dense
              icon="close"
              :aria-label="t('close')"
              @click="stockDetailsOpen = false"
            />
          </q-card-section>
          <q-card-section v-if="selectedStock">
            <ul class="q-pl-md q-my-none">
              <li v-for="detail in selectedStock.details" :key="detail.name" class="q-mb-md">
                <strong>{{ detail.name }} : {{ detail.quantity }}</strong>
                <ul>
                  <li v-for="packaging in detail.packagings" :key="packaging.boxPackaging">
                    {{
                      t('dashboard.stockBoxes', {
                        count: packaging.boxQuantity,
                        packaging: packaging.boxPackaging,
                      })
                    }}
                    —
                    {{ t('dashboard.stockOutsideBoxes', { count: packaging.quantityOutOfBox }) }}
                  </li>
                </ul>
              </li>
            </ul>
          </q-card-section>
        </q-card>
      </q-dialog>

      <q-card flat bordered class="q-mt-md">
        <q-card-section>
          <div class="row items-center justify-between">
            <h2 class="text-h6 text-primary q-my-none">{{ t(`dashboard.chart.${slide}`) }}</h2>
            <div>
              <q-btn
                flat
                round
                icon="chevron_left"
                :aria-label="t('dashboard.previousChart')"
                @click="changeSlide"
              />
              <span aria-live="polite">{{ slide === 'sessions' ? '1 / 2' : '2 / 2' }}</span>
              <q-btn
                flat
                round
                icon="chevron_right"
                :aria-label="t('dashboard.nextChart')"
                @click="changeSlide"
              />
            </div>
          </div>
          <q-carousel v-model="slide" animated height="300px">
            <q-carousel-slide name="sessions">
              <dashboard-chart :months="data.months" mode="sessions" />
            </q-carousel-slide>
            <q-carousel-slide name="calibers">
              <dashboard-chart :months="data.months" mode="calibers" />
            </q-carousel-slide>
          </q-carousel>
          <p v-if="!data.months.length || (slide === 'calibers' && !calibers.length)">
            {{ t('dashboard.empty') }}
          </p>
          <q-expansion-item :label="t('dashboard.chartData')">
            <q-table
              :rows="data.months"
              :columns="slide === 'sessions' ? sessionColumns : caliberColumns"
              :pagination="{ rowsPerPage: 0 }"
              :aria-label="t(`dashboard.chart.${slide}`)"
              row-key="month"
              flat
              bordered
              hide-bottom
            >
              <template #body-cell-month="props">
                <th scope="row" class="text-left">{{ formatMonth(props.row.month) }}</th>
              </template>
            </q-table>
          </q-expansion-item>
        </q-card-section>
      </q-card>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useKeycloak } from '@josempgon/vue-keycloak'
import {
  DashboardControllerGetDashboardParamsPeriodEnum as Period,
  type DashboardMonthDto,
} from '@/api/Api'
import type { QTableColumn } from 'quasar'
import { useDashboard } from '@/composables/useDashboard'
import DashboardChart from '@/components/dashboard/DashboardChart.vue'
import DashboardStockChart from '@/components/dashboard/DashboardStockChart.vue'
import { stockTotalTextColor } from '@/utils/stock.utils'

const { t, locale } = useI18n()
const { username, userId } = useKeycloak()
const period = ref<Period>(Period.Value6)
const slide = ref<'sessions' | 'calibers'>('sessions')
const stockDetailsOpen = ref(false)
const selectedStockId = ref<number | null>(null)
const { data, isPending, isError, refetch } = useDashboard(userId, period)
const selectedStock = computed(() =>
  data.value?.stock.find((stock) => stock.id === selectedStockId.value),
)
const stockDetailsTitle = computed(() =>
  t('dashboard.stockDetailsFor', {
    caliber: selectedStock.value?.name || t('dashboard.unknownCaliber'),
  }),
)
const periodOptions = computed(() => [
  { label: t('dashboard.months', { count: 3 }), value: Period.Value3 },
  { label: t('dashboard.months', { count: 6 }), value: Period.Value6 },
  { label: t('dashboard.months', { count: 12 }), value: Period.Value12 },
  { label: t('dashboard.all'), value: Period.All },
])
const rankGroups = computed(() => [
  { key: 'ammunition', rows: data.value?.ammunition ?? [] },
  { key: 'setups', rows: data.value?.setups ?? [] },
  { key: 'ranges', rows: data.value?.ranges ?? [] },
])
const bestGroups = computed(() => [
  { key: 'standardDeviations', rows: data.value?.standardDeviations ?? [] },
  { key: 'spreads', rows: data.value?.spreads ?? [] },
])
const calibers = computed(() => data.value?.months[0]?.calibers ?? [])
const formatDate = (date: string) =>
  new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium' }).format(new Date(date))
const formatMonth = (month: string) =>
  new Intl.DateTimeFormat(locale.value, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${month}-01T12:00:00Z`),
  )
const sessionColumns = computed<QTableColumn<DashboardMonthDto>[]>(() => [
  {
    name: 'month',
    label: t('dashboard.month'),
    field: 'month',
    format: formatMonth,
    align: 'left',
  },
  { name: 'sessions', label: t('dashboard.chart.sessions'), field: 'sessions', align: 'left' },
  {
    name: 'rounds',
    label: t('dashboard.monthlyRounds'),
    field: (row) => row.calibers.reduce((sum, caliber) => sum + caliber.quantity, 0),
    align: 'left',
  },
])
const caliberColumns = computed<QTableColumn<DashboardMonthDto>[]>(() => [
  sessionColumns.value[0]!,
  ...calibers.value.map((caliber) => ({
    name: `caliber-${caliber.id}`,
    label: caliber.name || t('dashboard.unknownCaliber'),
    field: (row: DashboardMonthDto) =>
      row.calibers.find((item) => item.id === caliber.id)?.quantity ?? 0,
    align: 'left' as const,
  })),
])
const changeSlide = () => {
  slide.value = slide.value === 'sessions' ? 'calibers' : 'sessions'
}
const openStockDetails = (id: number) => {
  selectedStockId.value = id
  stockDetailsOpen.value = true
}
</script>

<style scoped>
.dashboard {
  max-width: 1500px;
  margin: auto;
}
.period {
  min-width: 180px;
}
</style>
