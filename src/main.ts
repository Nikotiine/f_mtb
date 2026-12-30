import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { Dialog, Notify, Quasar } from 'quasar'
import fr from 'quasar/lang/fr'
import App from './App.vue'
import axiosInstance from '../axios.interceptor'
import router from './router'
import { vueKeycloak } from '@josempgon/vue-keycloak'
// Import icon libraries
import '@quasar/extras/material-icons/material-icons.css'

// Import Quasar css
import 'quasar/src/css/index.sass'
import './assets/theme.css'
import { initTheme } from '@/utils/theme'
import i18n from '@/i18n'
import { VueQueryPlugin } from '@tanstack/vue-query'

const app = createApp(App)

app.use(createPinia())

app.use(Quasar, {
  plugins: { Dialog, Notify },
  lang: fr,
})
initTheme()
app.use(vueKeycloak, async () => {
  const silentCheckSsoRedirectUri = `${location.origin}/silent-check-sso.html`
  return {
    config: {
      url: 'http://localhost:8080',
      realm: 'ma-table-balistique',
      clientId: 'ma_table_balistique_public',
    },
    initOptions: {
      onLoad: 'check-sso',
      silentCheckSsoRedirectUri,
      checkLoginIframe: false,
    },
  }
})
app.use(router)
app.use(i18n)
app.use(VueQueryPlugin)
app.config.globalProperties.$axios = axiosInstance
app.mount('#app')
