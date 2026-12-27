import type { RouteLocationRaw } from 'vue-router'

export interface Breadcrumb {
  label: string
  icon: string
  to?: RouteLocationRaw
}

declare module 'vue-router' {
  interface RouteMeta {
    breadcrumbs?: Breadcrumb[]
  }
}
