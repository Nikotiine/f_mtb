import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { useKeycloak } from '@josempgon/vue-keycloak'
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

      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/ConverterView.vue'),
    },
    {
      path: '/stocks',
      name: 'stocks',
      meta: {
        requiresAuth: false,
      },

      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/stock/StockFormView.vue'),
    },
    {
      path: '/ammunition/new',
      name: 'ammunition-new',
      meta: {
        requiresAuth: false,
      },

      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/ammunition/AmmunitionFormView.vue'),
    },
  ],
})
router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) {
    return true
  }

  const { isAuthenticated, keycloak } = useKeycloak()

  // Attendre la fin de check-sso si Keycloak n'est pas encore initialisé

  await new Promise<void>((resolve) => {
    const interval = setInterval(() => {
      clearInterval(interval)
      resolve()
    }, 50)
  })
  console.log(`${window.location.origin}${to.fullPath}`)
  if (isAuthenticated.value) {
    return true
  }

  console.log(`${window.location.origin}${to.fullPath}`)
  await keycloak.value?.login()

  // Bloque la navigation vers /stock pendant la redirection vers Keycloak
  return false
})

export default router
