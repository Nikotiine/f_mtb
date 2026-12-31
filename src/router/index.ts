import { createRouter, createWebHistory, type RouteLocationNormalizedLoaded } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { useKeycloak } from '@josempgon/vue-keycloak'
import type { Breadcrumb } from './breadcrumb'

const homeBreadcrumb: Breadcrumb = { label: 'navigation.home', icon: 'home', to: { name: 'home' } }
const setupBreadcrumbs: Breadcrumb[] = [
  homeBreadcrumb,
  { label: 'navigation.setups', icon: 'list', to: { name: 'setups' } },
]
// `?stock=` : la séance a été ouverte depuis l'historique d'un stock
const setupParentBreadcrumbs = ({ query }: RouteLocationNormalizedLoaded): Breadcrumb[] =>
  query.stock
    ? [
        homeBreadcrumb,
        {
          label: 'navigation.stock',
          icon: 'list',
          to: { name: 'stocks', query: { stock: query.stock } },
        },
      ]
    : setupBreadcrumbs

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/convert',
      name: 'convert',
      meta: {
        requiresAuth: false,
        breadcrumbs: [homeBreadcrumb, { label: 'converter.title', icon: 'swap_horiz' }],
      },
      component: () => import('../views/ConverterView.vue'),
    },
    {
      path: '/stocks',
      name: 'stocks',
      props: ({ query }) => ({ stock: query.stock, caliber: query.caliber }),
      meta: {
        requiresAuth: true,
        breadcrumbs: [homeBreadcrumb, { label: 'navigation.stock', icon: 'list' }],
      },
      component: () => import('../views/stock/StockTableView.vue'),
    },
    {
      path: '/setups',
      name: 'setups',
      meta: {
        requiresAuth: true,
        breadcrumbs: setupBreadcrumbs,
      },
      component: () => import('../views/user-setup/UserSetupTableView.vue'),
    },
    {
      path: '/setup/:id',
      name: 'setup-detail',
      props: ({ params, query }) => ({ ...params, practice: query.practice, stock: query.stock }),
      meta: {
        requiresAuth: true,
        breadcrumbs: (route) => [
          ...setupParentBreadcrumbs(route),
          { label: 'setup.detail', icon: 'description' },
        ],
      },
      component: () => import('../views/user-setup/UserSetupDetailView.vue'),
    },
    {
      path: '/setup/:id/practice/:practiceId/chart',
      name: 'shooting-practice-speed-chart',
      props: true,
      meta: {
        requiresAuth: true,
        breadcrumbs: (route) => [
          ...setupParentBreadcrumbs(route),
          {
            label: 'setup.detail',
            icon: 'description',
            to: {
              name: 'setup-detail',
              params: { id: route.params.id },
              query: route.query.stock
                ? { practice: route.params.practiceId, stock: route.query.stock }
                : {},
            },
          },
          { label: 'practice.speedChart', icon: 'show_chart' },
        ],
      },
      component: () => import('../views/user-setup/ShootingPracticeChartView.vue'),
    },
    {
      path: '/ammunitions',
      name: 'ammunitions',
      meta: {
        requiresAuth: false,
        breadcrumbs: [homeBreadcrumb, { label: 'navigation.ammunition', icon: 'list' }],
      },
      component: () => import('../views/ammunition/AmmunitionTableView.vue'),
    },
    {
      path: '/weapons',
      name: 'weapons',
      meta: {
        requiresAuth: false,
        breadcrumbs: [homeBreadcrumb, { label: 'navigation.weapons', icon: 'list' }],
      },
      component: () => import('../views/weapons/WeaponsTableView.vue'),
    },
    {
      path: '/optics',
      name: 'optics',
      meta: {
        requiresAuth: false,
        breadcrumbs: [homeBreadcrumb, { label: 'navigation.optic', icon: 'list' }],
      },
      component: () => import('../views/optic/OpticTableView.vue'),
    },
  ],
})
router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) {
    return true
  }

  const { isAuthenticated, keycloak } = useKeycloak()

  // Attendre brièvement que l'instance Keycloak et l'échange du #code soient prêts au rechargement
  if (window.location.hash.includes('code=') || window.location.hash.includes('state=')) {
    await new Promise<void>((resolve) => {
      let attempts = 0
      const interval = setInterval(() => {
        attempts += 1
        if (isAuthenticated.value || keycloak.value?.authenticated || attempts >= 40) {
          clearInterval(interval)
          resolve()
        }
      }, 50)
    })
  }

  // Nettoyer le hash uniquement une fois authentifié
  if (
    (isAuthenticated.value || keycloak.value?.authenticated) &&
    (window.location.hash.includes('code=') || window.location.hash.includes('state='))
  ) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
  }

  if (isAuthenticated.value || keycloak.value?.authenticated) {
    return true
  }

  await keycloak.value?.login({
    redirectUri: `${window.location.origin}${router.resolve({ path: to.path, query: to.query }).href}`,
  })

  return false
})

export default router
