import { flushPromises, mount } from '@vue/test-utils'
import { QTable, Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { describe, expect, it } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import en from '@/i18n/locale/en.json'
import ShotSpeedTable from '../ShotSpeedTable.vue'

const colors = { sd1: '#1565c0', sd2: '#7b3fc4', outside: '#d32f2f' }
const shots = Array.from({ length: 45 }, (_, i) => ({
  number: i + 1,
  speed: [310, 303, 318][i % 3]!,
  coldBore: i === 3 ? undefined : i === 0 || i === 1 ? 'X' : ' ',
  cleanBore: i === 3 ? undefined : i === 0 ? 'X' : '',
}))

function render() {
  const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr, en } })
  const wrapper = mount(ShotSpeedTable, {
    props: { shots, averageSpeed: 310, standardDeviation: 3.5, pointColors: colors },
    global: { plugins: [Quasar, i18n] },
  })
  return { wrapper, i18n }
}

describe('ShotSpeedTable', () => {
  it('displays the speed, colored zone and icons only for filled fields', async () => {
    const { wrapper, i18n } = render()
    await flushPromises()
    expect(wrapper.findAll('thead th').map((th) => th.text())).toEqual([
      'Tir',
      'Vitesse (m/s)',
      'Zone',
      'Âme froide',
      'Canon propre',
    ])
    const rows = wrapper.findAll('tbody tr')
    expect(rows).toHaveLength(10)
    expect(
      rows[0]!
        .findAll('td')
        .slice(0, 3)
        .map((cell) => cell.text()),
    ).toEqual(['1', '310 m/s', 'SD1'])
    expect(rows[1]!.findAll('td')[2]!.text()).toBe('SD2')
    expect(rows[2]!.findAll('td')[2]!.text()).toBe('Hors SD2')
    expect((rows[0]!.findAll('td')[2]!.element as HTMLElement).style.color).toBe(
      'rgb(21, 101, 192)',
    )
    expect((rows[1]!.findAll('td')[2]!.element as HTMLElement).style.color).toBe(
      'rgb(123, 63, 196)',
    )
    expect((rows[2]!.findAll('td')[2]!.element as HTMLElement).style.color).toBe('rgb(211, 47, 47)')
    expect(rows[0]!.find('[role="img"][aria-label="Âme froide"]').exists()).toBe(true)
    expect(rows[0]!.find('[role="img"][aria-label="Canon propre"]').exists()).toBe(true)
    expect(rows[1]!.find('[aria-label="Âme froide"]').exists()).toBe(true)
    expect(rows[1]!.find('[aria-label="Canon propre"]').exists()).toBe(false)
    expect(rows[2]!.findAll('[role="img"]')).toHaveLength(0)
    expect(rows[3]!.findAll('[role="img"]')).toHaveLength(0)
    i18n.global.locale.value = 'en'
    await flushPromises()
    expect(wrapper.find('thead').text()).toContain('Cold bore')
    expect(wrapper.find('[role="img"][aria-label="Clean barrel"]').exists()).toBe(true)
    wrapper.unmount()
  })

  it('offers 10, 25 and 50 rows and paginates without losing shots', async () => {
    const { wrapper } = render()
    const table = wrapper.findComponent(QTable)
    expect(table.props('rowsPerPageOptions')).toEqual([10, 25, 50])
    expect(wrapper.findAll('tbody tr')).toHaveLength(10)
    table.vm.setPagination({ page: 1, rowsPerPage: 25 })
    await flushPromises()
    expect(wrapper.findAll('tbody tr')).toHaveLength(25)
    table.vm.setPagination({ page: 1, rowsPerPage: 50 })
    await flushPromises()
    expect(wrapper.findAll('tbody tr')).toHaveLength(45)
    wrapper.unmount()
  })
})
