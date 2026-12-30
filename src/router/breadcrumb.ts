import type { RouteLocationNormalizedLoaded, RouteLocationRaw } from 'vue-router'

export interface Breadcrumb {
  label: string
  icon: string
  to?: RouteLocationRaw | ((route: RouteLocationNormalizedLoaded) => RouteLocationRaw)
}

declare module 'vue-router' {
  interface RouteMeta {
    breadcrumbs?: Breadcrumb[]
  }
}
