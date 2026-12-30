import { flushPromises, mount } from '@vue/test-utils'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { createMemoryHistory, createRouter } from 'vue-router'
import { describe, expect, it } from 'vitest'
import appRouter from '@/router'
import en from '@/i18n/locale/en.json'
import fr from '@/i18n/locale/fr.json'
import RouteBreadcrumbs from '../RouteBreadcrumbs.vue'

async function render(path: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: appRouter.options.routes.map((route) => ({
      path: route.path,
      name: route.name,
      meta: route.meta,
      component: { template: '<div />' },
    })),
  })
  await router.push(path)
  await router.isReady()
  const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr, en } })
  const wrapper = mount(RouteBreadcrumbs, { global: { plugins: [Quasar, i18n, router] } })
  return { wrapper, router, i18n }
}

describe('route breadcrumbs', () => {
  it('uses the setup route metadata for links, icons, and the current page', async () => {
    const { wrapper, router } = await render('/setups')
    expect(wrapper.get('nav').attributes('aria-label')).toBe('Fil d’Ariane')
    expect(wrapper.get('a').attributes('href')).toBe('/')
    expect(wrapper.get('[aria-current="page"]').text()).toContain('Mes setups')
    expect(wrapper.findAll('.q-icon').map((icon) => icon.text())).toEqual(['home', 'list'])

    await router.push('/setup/42')
    await wrapper.setProps({ currentLabel: 'Model A' })
    expect(wrapper.findAll('a').map((link) => link.attributes('href'))).toEqual(['/', '/setups'])
    expect(wrapper.get('[aria-current="page"]').text()).toContain('Model A')
    expect(wrapper.findAll('.q-icon').map((icon) => icon.text())).toEqual([
      'home',
      'list',
      'description',
    ])
    await wrapper.get('a[href="/setups"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/setups')
    wrapper.unmount()
  })

  it('translates fallback labels reactively and hides itself outside configured routes', async () => {
    const { wrapper, router, i18n } = await render('/setup/1')
    expect(wrapper.get('[aria-current="page"]').text()).toContain('Détail de la configuration')
    i18n.global.locale.value = 'en'
    await wrapper.vm.$nextTick()
    expect(wrapper.get('nav').text()).toContain('Home')
    expect(wrapper.get('nav').text()).toContain('My setups')
    expect(wrapper.get('[aria-current="page"]').text()).toContain('Setup details')
    await wrapper.setProps({ currentLabel: 'Model A' })
    await wrapper.setProps({ currentLabel: undefined })
    expect(wrapper.get('[aria-current="page"]').text()).toContain('Setup details')
    await router.push('/')
    expect(wrapper.find('nav').exists()).toBe(false)
    wrapper.unmount()
  })

  it('links the chart breadcrumb back to the matching setup route', async () => {
    const { wrapper, router } = await render('/setup/42/practice/7/chart')
    expect(wrapper.get('[aria-current="page"]').text()).toContain('Courbe des vitesses')
    expect(wrapper.findAll('.q-icon').map((icon) => icon.text())).toEqual([
      'home',
      'list',
      'description',
      'show_chart',
    ])
    expect(wrapper.findAll('a').map((link) => link.attributes('href'))).toEqual([
      '/',
      '/setups',
      '/setup/42',
    ])
    await wrapper.get('a[href="/setup/42"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/setup/42')
    wrapper.unmount()
  })

  it('leads back to the originating stock when the session was opened from it', async () => {
    const { wrapper, router } = await render('/setup/42?practice=7&stock=3')
    const hrefs = () => wrapper.findAll('a').map((link) => link.attributes('href'))
    expect(hrefs()).toEqual(['/', '/stocks?stock=3'])

    await router.push('/setup/42/practice/7/chart?stock=3')
    await flushPromises()
    expect(hrefs()).toEqual(['/', '/stocks?stock=3', '/setup/42?practice=7&stock=3'])
    wrapper.unmount()
  })

  it.each([
    ['/ammunitions', 'Munitions', 'Ammunition', 'list'],
    ['/weapons', 'Armes', 'Weapons', 'list'],
    ['/stocks', 'Mon stock', 'My stock', 'list'],
    ['/convert', "Convertisseur d'unité", 'Unit converter', 'swap_horiz'],
  ])('renders translated breadcrumb and home link for %s', async (path, french, english, icon) => {
    const { wrapper, router, i18n } = await render(path)
    expect(wrapper.get('[aria-current="page"]').text()).toContain(french)
    expect(wrapper.findAll('.q-icon').map((item) => item.text())).toEqual(['home', icon])
    i18n.global.locale.value = 'en'
    await wrapper.vm.$nextTick()
    expect(wrapper.get('[aria-current="page"]').text()).toContain(english)
    await wrapper.get('a[href="/"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('home')
    wrapper.unmount()
  })
})
