import type { RouteLocationNormalizedLoaded, RouteLocationRaw } from 'vue-router'

export interface Breadcrumb {
  label: string
  icon: string
  to?: RouteLocationRaw
}

declare module 'vue-router' {
  interface RouteMeta {
    breadcrumbs?: Breadcrumb[] | ((route: RouteLocationNormalizedLoaded) => Breadcrumb[])
  }
}
