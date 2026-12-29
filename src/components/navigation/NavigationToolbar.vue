<template>
  <header class="q-pa-md">
    <nav :aria-label="t('navigation.menu')">
      <q-toolbar class="bg-primary">
        <q-btn flat round dense icon="menu" class="q-mr-sm" :aria-label="t('navigation.menu')">
          <q-menu>
            <q-list style="min-width: 100px" class="text-black">
              <q-item clickable v-close-popup>
                <q-item-section>
                  <router-link to="/">{{ t('navigation.home') }}</router-link>
                </q-item-section>
              </q-item>
              <q-separator />
              <q-item clickable v-close-popup>
                <q-item-section>
                  <router-link to="convert">{{ t('navigation.convert') }}</router-link>
                </q-item-section>
              </q-item>
              <q-separator />
              <!--              <q-item clickable v-close-popup>
                <q-item-section>{{ t('navigation.weapon') }}</q-item-section>
              </q-item>
              <q-item clickable v-close-popup>
                <q-item-section>{{ t('navigation.weather') }}</q-item-section>
              </q-item>-->

              <q-item clickable v-close-popup>
                <q-item-section>{{ t('navigation.calculation') }}</q-item-section>
              </q-item>
              <q-separator />
              <q-item clickable v-close-popup>
                <q-item-section>
                  <router-link :to="{ name: 'ammunitions' }">{{
                    t('navigation.ammunition')
                  }}</router-link>
                </q-item-section>
              </q-item>
              <q-item clickable v-close-popup>
                <q-item-section>
                  <router-link :to="{ name: 'weapons' }">{{ t('navigation.weapons') }}</router-link>
                </q-item-section>
              </q-item>
              <q-item clickable v-close-popup>
                <q-item-section>
                  <router-link :to="{ name: 'optics' }">{{ t('navigation.optic') }}</router-link>
                </q-item-section>
              </q-item>

              <q-separator />

              <q-item clickable v-close-popup>
                <q-item-section>
                  <router-link :to="{ name: 'stocks' }">{{ t('navigation.stock') }}</router-link>
                </q-item-section>
              </q-item>
              <q-item clickable v-close-popup>
                <q-item-section>
                  <router-link :to="{ name: 'setups' }">{{ t('navigation.setups') }}</router-link>
                </q-item-section>
              </q-item>

              <q-item clickable v-close-popup>
                <q-item-section>{{ t('navigation.profile') }}</q-item-section>
              </q-item>

              <!--            <q-separator />
            <q-item clickable v-close-popup>
              <q-item-section>Help &amp; Feedback</q-item-section>
            </q-item>-->
            </q-list>
          </q-menu>
        </q-btn>
        <q-avatar>
          <img src="https://cdn.quasar.dev/logo-v2/svg/logo-mono-white.svg" alt="" />
        </q-avatar>

        <q-toolbar-title>{{ t('navigation.title') }}</q-toolbar-title>

        <q-btn
          flat
          round
          dense
          icon="login"
          :aria-label="t('navigation.login')"
          @click="onLogin()"
          v-if="!isAuthenticated"
        >
          <q-tooltip> {{ t('navigation.login') }} </q-tooltip>
        </q-btn>
        <q-btn
          flat
          round
          dense
          icon="logout"
          :aria-label="t('navigation.logout')"
          @click="onLogout()"
          v-if="isAuthenticated"
        >
          <q-tooltip> {{ t('navigation.logout') }} </q-tooltip>
        </q-btn>
      </q-toolbar>
    </nav>
  </header>
</template>
<script setup lang="ts">
import { getToken, useKeycloak } from '@josempgon/vue-keycloak'
import { useI18n } from 'vue-i18n'

const { isAuthenticated, keycloak } = useKeycloak()
const { t } = useI18n()
const onLogin = async () => {
  if (!isAuthenticated.value) {
    keycloak.value?.login()
  }
}
const onLogout = () => {
  if (isAuthenticated) {
    keycloak.value?.logout()
  }
}
</script>
<style scoped></style>
