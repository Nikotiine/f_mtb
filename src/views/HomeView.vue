<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useKeycloak } from '@josempgon/vue-keycloak'
import DashboardView from './DashboardView.vue'
const { t } = useI18n()
const { isAuthenticated, isPending, keycloak } = useKeycloak()
const features = [
  { key: 'setups', icon: 'tune' },
  { key: 'sessions', icon: 'event_note' },
  { key: 'stock', icon: 'inventory_2' },
  { key: 'dashboard', icon: 'insights' },
] as const
</script>

<template>
  <div v-if="isPending" role="status">{{ t('dashboard.loading') }}</div>
  <dashboard-view v-else-if="isAuthenticated" />
  <div v-else class="visitor-home">
    <section class="hero" aria-labelledby="home-title">
      <div class="hero-content">
        <p class="eyebrow">{{ t('home.eyebrow') }}</p>
        <h1 id="home-title">{{ t('home.title') }}</h1>
        <p class="hero-description">{{ t('home.introduction') }}</p>
        <div class="hero-actions">
          <button type="button" class="login-button" @click="keycloak?.login()">
            {{ t('home.login') }}
            <span class="material-icons" aria-hidden="true">arrow_forward</span>
          </button>
          <button type="button" class="access-button" disabled>
            {{ t('home.requestAccess') }} <span>({{ t('home.comingSoon') }})</span>
          </button>
        </div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <span class="material-icons">insights</span>
      </div>
    </section>

    <section class="features" aria-labelledby="features-title">
      <p class="eyebrow">{{ t('home.connectedEyebrow') }}</p>
      <h2 id="features-title">{{ t('home.featuresTitle') }}</h2>
      <p class="section-description">{{ t('home.featuresIntroduction') }}</p>
      <div class="feature-grid">
        <article v-for="feature in features" :key="feature.key" class="feature-card">
          <span class="feature-icon material-icons" aria-hidden="true">{{ feature.icon }}</span>
          <h3>{{ t(`home.features.${feature.key}.title`) }}</h3>
          <p>{{ t(`home.features.${feature.key}.description`) }}</p>
        </article>
      </div>
    </section>

    <section class="public-section" aria-labelledby="public-title">
      <div>
        <h2 id="public-title">{{ t('home.publicTitle') }}</h2>
        <p>{{ t('home.publicDescription') }}</p>
      </div>
      <nav class="public-links" :aria-label="t('home.publicTitle')">
        <router-link :to="{ name: 'ammunitions' }">{{ t('navigation.ammunition') }}</router-link>
        <router-link :to="{ name: 'weapons' }">{{ t('navigation.weapons') }}</router-link>
        <router-link :to="{ name: 'optics' }">{{ t('navigation.optic') }}</router-link>
        <router-link :to="{ name: 'convert' }">{{ t('converter.title') }}</router-link>
        <button type="button" class="future-link" disabled>
          {{ t('navigation.calculation') }} ({{ t('home.comingSoon') }})
        </button>
      </nav>
    </section>
  </div>
</template>

<style scoped>
.visitor-home {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem 1rem 3rem;
  color: var(--color-heading);
}
.hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  padding: clamp(1.5rem, 5vw, 4rem);
  border-radius: 1.25rem;
  background: #eaf3fc;
}
.hero-content {
  max-width: 42rem;
}
.eyebrow {
  color: #07529b;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-size: 0.8rem;
}
h1 {
  margin: 0.5rem 0 1rem;
  font-size: clamp(2rem, 5vw, 3.5rem);
  line-height: 1.15;
  font-weight: 700;
}
.hero-description {
  font-size: 1.15rem;
  max-width: 38rem;
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.5rem;
}
.login-button,
.access-button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.1rem;
  border: 0;
  border-radius: 0.5rem;
  font: inherit;
  font-weight: 600;
}
.login-button {
  background: #07529b;
  color: white;
  cursor: pointer;
}
.access-button {
  background: #d3e1ee;
  color: #30465c;
  cursor: not-allowed;
}
.login-button:hover {
  background: #063e75;
}
.login-button:focus-visible,
.public-links a:focus-visible {
  outline: 3px solid var(--color-focus, #1976d2);
  outline-offset: 3px;
}
.hero-art {
  display: grid;
  place-items: center;
  flex: 0 0 10rem;
  height: 10rem;
  border-radius: 50%;
  background: #d3e6f8;
  color: #07529b;
}
.hero-art .material-icons {
  font-size: 5rem;
}
.features {
  padding: 3rem 0;
}
h2 {
  margin: 0.4rem 0;
  font-size: clamp(1.5rem, 3vw, 2rem);
  line-height: 1.25;
  font-weight: 700;
}
.section-description {
  margin-bottom: 1.5rem;
}
.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
  gap: 1rem;
}
.feature-card {
  padding: 1.5rem;
  border: 1px solid #c8d7e5;
  border-radius: 0.9rem;
}
.feature-icon {
  padding: 0.6rem;
  border-radius: 0.6rem;
  background: #eaf3fc;
  color: #07529b;
}
.feature-card h3 {
  margin: 1rem 0 0.4rem;
  font-size: 1.15rem;
  line-height: 1.3;
  font-weight: 700;
}
.public-section {
  padding: 1.5rem;
  border-radius: 0.9rem;
  background: #f0f4f7;
}
.public-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.5rem;
  margin-top: 1rem;
}
.public-links a {
  color: #07529b;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
.future-link {
  padding: 0;
  border: 0;
  background: transparent;
  color: #455d73;
  font: inherit;
  cursor: not-allowed;
}
:global(body.body--dark .visitor-home .hero),
:global(body.body--dark .visitor-home .public-section) {
  background: #233344;
}
:global(body.body--dark .visitor-home .eyebrow),
:global(body.body--dark .visitor-home .public-links a) {
  color: #a7d2ff;
}
:global(body.body--dark .visitor-home .access-button) {
  background: #3b5064;
  color: #fff;
}
:global(body.body--dark .visitor-home .future-link) {
  color: #d2dce6;
}
:global(body.body--dark .visitor-home .feature-card) {
  border-color: #687a8b;
}
@media (max-width: 599px) {
  .hero-art {
    display: none;
  }
}
</style>
