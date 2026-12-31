import { flushPromises, mount } from '@vue/test-utils'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { ref } from 'vue'
import { createI18n } from 'vue-i18n'
import { Quasar, Screen } from 'quasar'
import { createMemoryHistory, createRouter } from 'vue-router'
import { describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import en from '@/i18n/locale/en.json'
import App from '../App.vue'

const authenticated = ref(true)
const userId = ref('alice')
const hasBackVersion = ref(true)
vi.mock('@josempgon/vue-keycloak', () => ({
  useKeycloak: () => ({ isAuthenticated: authenticated, userId, keycloak: ref(null) }),
}))
vi.mock('@/composables/useApp', () => ({
  useAppBackVersionQuery: () => ({ data: ref('0.4.1'), isSuccess: hasBackVersion }),
}))

const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr, en } })

describe('dashboard cache', () => {
  it('efface les statistiques personnelles lors de la deconnexion', async () => {
    const client = new QueryClient()
    client.setQueryData(['dashboard', 'alice', '6'], { stock: 5 })
    const wrapper = mount(App, {
      global: {
        plugins: [[VueQueryPlugin, { queryClient: client }], i18n, Quasar],
        stubs: { NavigationToolbar: true, NavigationSidebar: true, RouterView: true },
      },
    })
    authenticated.value = false
    await wrapper.vm.$nextTick()
    expect(client.getQueryData(['dashboard', 'alice', '6'])).toBeUndefined()
    wrapper.unmount()
    authenticated.value = true
  })

  it('affiche les versions dans le pied de page, connecte ou visiteur', async () => {
    const wrapper = mount(App, {
      global: {
        plugins: [[VueQueryPlugin, { queryClient: new QueryClient() }], i18n, Quasar],
        stubs: { NavigationToolbar: true, NavigationSidebar: true, RouterView: true },
      },
    })
    const footer = wrapper.get('footer')
    expect(footer.text()).toContain(`Version front : ${__APP_VERSION__}`)
    expect(footer.text()).toContain('Version back-end : 0.4.1')
    authenticated.value = false
    await wrapper.vm.$nextTick()
    expect(footer.text()).toContain('Version back-end : 0.4.1')
    hasBackVersion.value = false
    i18n.global.locale.value = 'en'
    await wrapper.vm.$nextTick()
    expect(footer.text()).toContain(`Frontend version : ${__APP_VERSION__}`)
    expect(footer.text()).not.toContain('0.4.1')
    wrapper.unmount()
    authenticated.value = true
    hasBackVersion.value = true
    i18n.global.locale.value = 'fr'
  })
})

describe('navigation laterale', () => {
  async function renderApp() {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', name: 'home', component: { template: '<div>Accueil</div>' } },
        { path: '/convert', name: 'convert', component: { template: '<div>Convertisseur</div>' } },
        ...['ammunitions', 'weapons', 'optics', 'stocks', 'setups'].map((name) => ({
          path: `/${name}`,
          name,
          component: { template: '<div>Page</div>' },
        })),
      ],
    })
    await router.push('/')
    await router.isReady()
    const wrapper = mount(App, {
      attachTo: document.body,
      global: {
        plugins: [Quasar, i18n, router, [VueQueryPlugin, { queryClient: new QueryClient() }]],
      },
    })
    return { wrapper, router }
  }

  it('conserve le mode reduit dans la session et permet de le retablir', async () => {
    sessionStorage.removeItem('navigation-compact')
    Screen.lt.md = false
    let { wrapper } = await renderApp()
    expect(wrapper.get('aside').text()).toContain('Mes setups')
    expect(wrapper.find('button[aria-label="Deconnexion"]').exists()).toBe(true)
    authenticated.value = false
    await wrapper.vm.$nextTick()
    expect(wrapper.find('button[aria-label="Connexion"]').exists()).toBe(true)
    expect(wrapper.find('aside a[aria-label="Mes setups"]').exists()).toBe(true)
    authenticated.value = true
    await wrapper.vm.$nextTick()
    await wrapper.get('button[aria-label="Réduire le menu"]').trigger('click')
    expect(sessionStorage.getItem('navigation-compact')).toBe('true')
    expect(wrapper.get('aside').text()).not.toContain('Mes setups')
    expect(wrapper.find('aside a[aria-label="Mes setups"]').exists()).toBe(true)
    wrapper.unmount()

    ;({ wrapper } = await renderApp())
    expect(wrapper.get('button[aria-label="Développer le menu"]').attributes('aria-expanded')).toBe(
      'false',
    )
    await wrapper.get('button[aria-label="Développer le menu"]').trigger('click')
    expect(sessionStorage.getItem('navigation-compact')).toBe('false')
    expect(wrapper.get('aside').text()).toContain('Mes setups')
    expect(wrapper.get('[aria-disabled="true"]').text()).toContain('bientôt disponible')
    expect(wrapper.get('[aria-disabled="true"]').attributes('tabindex')).toBe('0')
    wrapper.unmount()
    sessionStorage.removeItem('navigation-compact')
  })

  it('ouvre le panneau mobile puis le ferme apres navigation sans changer le mode bureau', async () => {
    sessionStorage.setItem('navigation-compact', 'true')
    Screen.lt.md = true
    const { wrapper, router } = await renderApp()
    expect(wrapper.find('aside').exists()).toBe(false)
    await wrapper.get('button[aria-label="Ouvrir le menu"]').trigger('click')
    await flushPromises()
    expect(document.querySelector('[role="dialog"]')).not.toBeNull()
    const link = document.querySelector<HTMLAnchorElement>(
      '[role="dialog"] a[aria-label="Optiques"]',
    )
    expect(link).not.toBeNull()
    link?.click()
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('optics')
    expect(wrapper.getComponent({ name: 'QDialog' }).props('modelValue')).toBe(false)
    expect(sessionStorage.getItem('navigation-compact')).toBe('true')
    wrapper.unmount()
    sessionStorage.removeItem('navigation-compact')
    Screen.lt.md = false
  })
})
