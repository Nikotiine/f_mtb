// axios.interceptor.ts
import axios from 'axios'
import { getToken, useKeycloak } from '@josempgon/vue-keycloak'

const axiosInstance = axios.create({
  baseURL: '',
  headers: {
    'Content-Type': 'application/json',
  },
})

axiosInstance.interceptors.request.use(
  async (config) => {
    try {
      const keycloak = useKeycloak()
      const isAuth = Boolean(keycloak?.isAuthenticated?.value ?? keycloak?.isAuthenticated)

      if (isAuth && config.headers) {
        const token = await getToken()
        if (token) {
          config.headers['Authorization'] = `Bearer ${token}`
        }
      }
    } catch {
      // Utilisateur non connecté ou plugin non initialisé : on laisse passer la requête publique
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const isHandledDelete =
      error.config?.method?.toLowerCase() === 'delete' &&
      /^\/api\/(?:shooting-practice|ammunition-stock|ammunition|weapon)\/\d+$/.test(
        error.config?.url ?? '',
      )
    const isHandledPracticeUpdate =
      error.config?.method?.toLowerCase() === 'put' &&
      /^\/api\/shooting-practice\/\d+$/.test(error.config?.url ?? '')
    const isHandledSetupUpdate =
      error.config?.method?.toLowerCase() === 'patch' &&
      /^\/api\/user-setup\/\d+\/(?:shot-count|zeroing-distance)$/.test(error.config?.url ?? '')
    const isHandledCatalogUpdate =
      error.config?.method?.toLowerCase() === 'patch' &&
      /^\/api\/(?:weapon|ammunition)\/\d+$/.test(error.config?.url ?? '')
    if (
      error.response &&
      error.response.status === 404 &&
      !isHandledDelete &&
      !isHandledPracticeUpdate &&
      !isHandledSetupUpdate &&
      !isHandledCatalogUpdate
    ) {
      window.location.href = '/error/404'
    }
    return Promise.reject(error)
  },
)

export default axiosInstance
