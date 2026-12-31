import { mount, RouterLinkStub } from '@vue/test-utils'
import { ref } from 'vue'
import { createI18n } from 'vue-i18n'
import { describe, expect, it, vi } from 'vitest'
import fr from '@/i18n/locale/fr.json'
import en from '@/i18n/locale/en.json'
import HomeView from '../HomeView.vue'

const authenticated = ref(false)
const pending = ref(false)
const login = vi.fn()
vi.mock('@josempgon/vue-keycloak', () => ({
  useKeycloak: () => ({
    isAuthenticated: authenticated,
    isPending: pending,
    keycloak: ref({ login }),
  }),
}))
describe('HomeView', () => {
  it('conserve l’accueil public et affiche le dashboard seulement apres connexion', async () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [createI18n({ legacy: false, locale: 'fr', messages: { fr } })],
        stubs: { DashboardView: true, RouterLink: RouterLinkStub },
      },
    })
    expect(wrapper.text()).toContain('Ma table balistique')
    expect(wrapper.find('dashboard-view-stub').exists()).toBe(false)
    authenticated.value = true
    await wrapper.vm.$nextTick()
    expect(wrapper.find('dashboard-view-stub').exists()).toBe(true)
    pending.value = true
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[role="status"]').exists()).toBe(true)
    wrapper.unmount()
    authenticated.value = false
    pending.value = false
  })

  it('presente les fonctionnalites, les liens publics et la connexion', async () => {
    const i18n = createI18n({ legacy: false, locale: 'fr', messages: { fr, en } })
    const wrapper = mount(HomeView, {
      global: { plugins: [i18n], stubs: { DashboardView: true, RouterLink: RouterLinkStub } },
    })
    expect(wrapper.get('h1').text()).toBe('Ma table balistique')
    expect(wrapper.findAll('article h3').map((heading) => heading.text())).toEqual([
      'Vos configurations',
      'Vos séances',
      'Votre stock',
      'Votre tableau de bord',
    ])
    expect(wrapper.findAllComponents(RouterLinkStub).map((link) => link.props('to'))).toEqual([
      { name: 'ammunitions' },
      { name: 'weapons' },
      { name: 'optics' },
      { name: 'convert' },
    ])
    await wrapper.get('button').trigger('click')
    expect(login).toHaveBeenCalledOnce()
    const disabledButtons = wrapper.findAll('button:disabled')
    expect(disabledButtons.map((button) => button.text())).toEqual([
      'Demander l’accès (bientôt disponible)',
      'Calcul de la chute (bientôt disponible)',
    ])
    i18n.global.locale.value = 'en'
    await wrapper.vm.$nextTick()
    expect(wrapper.get('button').text()).toContain('Sign in')
    expect(wrapper.get('button .material-icons').attributes('aria-hidden')).toBe('true')
    expect(wrapper.text()).toContain('Your dashboard')
    expect(wrapper.text()).toContain('Explore without signing in')
    expect(disabledButtons.map((button) => button.text())).toEqual([
      'Request access (coming soon)',
      'Bullet drop calculation (coming soon)',
    ])
    wrapper.unmount()
  })
})
