import { mount, flushPromises } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, describe, expect, it } from 'vitest'
import ShootingPracticeExpand from '../ShootinPracticeExpandComposant.vue'

const i18n = createI18n({
  legacy: false,
  locale: 'fr',
  messages: { fr: { cancel: 'Annuler', validate: 'Valider' } },
  missingWarn: false,
  fallbackWarn: false,
})

const practice = {
  pressure: 1013.25,
  temperature: 20,
  humidity: 60,
  windSpeed: 3,
  windDirection: 'Nord',
  notes: '',
  shootingAt: '2025-01-01T10:00:00.000Z',
  zeroingDistance: 50,
  elevationCorrection: 2,
  driftCorrection: 3,
  standardDeviation: 7,
  spread: 5,
  minAmmoSpeed: 500,
  maxAmmoSpeed: 600,
  averageSpeed: 555,
}

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/:pathMatch(.*)*', component: {} }],
})

function render() {
  return mount(ShootingPracticeExpand, {
    attachTo: document.body,
    props: practice,
    global: { plugins: [Quasar, i18n, router] },
  })
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('shooting practice detail editors', () => {
  it('only links to the chart when recorded shots exist', async () => {
    const wrapper = render()
    await wrapper.setProps({ chartTo: '/setup/42/practice/1/chart' })
    expect(wrapper.find('a').exists()).toBe(false)
    await wrapper.setProps({ shotCount: 2 })
    expect(wrapper.get('a').attributes('href')).toBe('/setup/42/practice/1/chart')
    wrapper.unmount()
  })

  it('shows the saved distance without an editor', () => {
    const wrapper = render()
    const distance = wrapper.findAll('.col').find((field) => field.text().includes('50 m'))!
    expect(distance.attributes('role')).toBeUndefined()
    expect(distance.findComponent({ name: 'QPopupEdit' }).exists()).toBe(false)
    wrapper.unmount()
  })

  it('associates each popup with the correct field', () => {
    const wrapper = render()
    const fields = [
      'shootingAt',
      'temperature',
      'pressure',
      'humidity',
      'windDirection',
      'windSpeed',
      'spread',
      'standardDeviation',
      'minAmmoSpeed',
      'maxAmmoSpeed',
      'averageSpeed',
      'elevationCorrection',
      'driftCorrection',
      'notes',
    ]
    const popups = wrapper.findAllComponents({ name: 'QPopupEdit' })
    expect(popups).toHaveLength(fields.length)
    popups.forEach((popup, index) => popup.vm.$emit('save', `value-${index}`))
    expect(wrapper.emitted('save')).toEqual(fields.map((field, index) => [field, `value-${index}`]))
    wrapper.unmount()
  })

  it('opens an editor with the keyboard and disables keyboard access while updating', async () => {
    const wrapper = render()
    const editor = wrapper.findAll('[role="button"]')[1]!
    await editor.trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(document.body.querySelector('.q-menu input[type="number"]')).not.toBeNull()
    await wrapper.setProps({ disabled: true })
    expect(editor.attributes('tabindex')).toBe('-1')
    expect(editor.attributes('aria-disabled')).toBe('true')
    wrapper.unmount()
  })

  it('saves only on confirmation and leaves the original prop untouched', async () => {
    const wrapper = render()
    await wrapper.findAll('.col')[1]!.trigger('click')
    await flushPromises()
    const input = document.body.querySelector<HTMLInputElement>('.q-menu input[type="number"]')!
    input.value = '21.25'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await flushPromises()
    const buttons = [...document.body.querySelectorAll('button')]
    buttons.find((button) => button.textContent?.includes('Valider'))!.click()
    await flushPromises()
    expect(wrapper.emitted('save')).toEqual([['temperature', '21.25']])
    expect(wrapper.props('temperature')).toBe(20)
    wrapper.unmount()
  })

  it.each(['cancel', 'dismiss'])('does not save when the popup is closed: %s', async (action) => {
    const wrapper = render()
    await wrapper.findAll('.col')[1]!.trigger('click')
    await flushPromises()
    const input = document.body.querySelector<HTMLInputElement>('.q-menu input[type="number"]')!
    input.value = '21.25'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await flushPromises()
    if (action === 'cancel') {
      ;[...document.body.querySelectorAll('button')]
        .find((button) => button.textContent?.includes('Annuler'))!
        .click()
    } else {
      const popup = wrapper.findAllComponents({ name: 'QPopupEdit' })[1]!
      ;(popup.vm as unknown as { hide: () => void }).hide()
    }
    await flushPromises()
    expect(wrapper.emitted('save')).toBeUndefined()
    wrapper.unmount()
  })
})
