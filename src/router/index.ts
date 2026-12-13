import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { useKeycloak } from '@josempgon/vue-keycloak'
import { watch } from 'vue'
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
      },
      component: () => import('../views/ConverterView.vue'),
    },
    {
      path: '/stocks',
      name: 'stocks',
      meta: {
        requiresAuth: true,
      },
      component: () => import('../views/stock/StockTableView.vue'),
    },
    {
      path: '/setups',
      name: 'setups',
      meta: {
        requiresAuth: true,
      },
      component: () => import('../views/user-setup/UserSetupTableView.vue'),
    },
    {
      path: '/setup/:id',
      name: 'setup-detail',
      props: true,
      meta: {
        requiresAuth: true,
      },
      component: () => import('../views/user-setup/UserSetupDetailView.vue'),
    },
    {
      path: '/ammunitions',
      name: 'ammunitions',
      meta: {
        requiresAuth: false,
      },
      component: () => import('../views/ammunition/AmmunitionTableView.vue'),
    },
    {
      path: '/weapons',
      name: 'weapons',
      meta: {
        requiresAuth: false,
      },
      component: () => import('../views/weapons/WeaponsTableView.vue'),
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
    redirectUri: `${window.location.origin}${to.path}`,
  })

  return false
})

export default router
