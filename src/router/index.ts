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
  ],
})
router.beforeEach(async (to) => {
  const { isAuthenticated, keycloak } = useKeycloak()
  if (!to.meta.requiresAuth) {
    return true
  }

  if (isAuthenticated.value) {
    console.log('token.value')
    return true
  }
  keycloak.value?.login()

  return true
})

export default router
