import { flushPromises, mount } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import en from '@/i18n/locale/en.json'
import ShootingPracticeChartView from '../ShootingPracticeChartView.vue'

const mocks = vi.hoisted(() => ({
  setup: {
    shootingHPractice: [
      {
        id: 7,
        averageSpeed: 310,
        standardDeviation: 3.5,
        shootingAt: '2025-01-01T10:00:00Z',
        range: '50 m',
        ammunitionFactory: 'Lapua',
        ammunitionName: 'Scenar',
        ammunitionWeight: 139,
      },
    ],
  },
}))
vi.mock('@/composables/useUserSetup.ts', async () => {
  const { ref } = await import('vue')
  return {
    useUserSetupQueryById: () => ({
      data: ref(mocks.setup),
      isLoading: ref(false),
      isError: ref(false),
      isSuccess: ref(true),
      refetch: vi.fn<() => void>(),
    }),
  }
})

const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr, en } })

const chartStub = {
  props: ['practiceId', 'averageSpeed', 'standardDeviation'],
  template: '<div data-test="chart" />',
}

function render(practiceId = '7') {
  return mount(ShootingPracticeChartView, {
    props: { id: '42', practiceId },
    global: {
      plugins: [Quasar, i18n],
      stubs: { RouteBreadcrumbs: true, ShotSpeedChart: chartStub },
    },
  })
}

describe('shooting practice chart page', () => {
  it('loads the selected session chart from its setup URL', async () => {
    const wrapper = render()
    await flushPromises()
    expect(wrapper.get('h1').text()).toBe(fr.practice.speedChart)
    expect(wrapper.find('[data-test="chart"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('Munition tirée : Lapua / Scenar / 139 gr')
    expect(wrapper.text()).toContain(`${fr.practice.standardDeviation} : 3.5 m/s`)
    expect(wrapper.findComponent(chartStub).props()).toMatchObject({
      practiceId: 7,
      averageSpeed: 310,
      standardDeviation: 3.5,
    })
    wrapper.unmount()
  })

  it('does not display a session from outside the setup', async () => {
    const wrapper = render('8')
    await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toBe(fr.practice.chartSessionUnavailable)
    expect(wrapper.find('[data-test="chart"]').exists()).toBe(false)
    wrapper.unmount()
  })
})
