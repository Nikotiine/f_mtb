import { useQuery } from '@tanstack/vue-query'
import type { Ref } from 'vue'
import { apiClient } from '@/services/apiClient.servicc'
import type { DashboardControllerGetDashboardParamsPeriodEnum } from '@/api/Api'

export function useDashboard(
  userId: Ref<string>,
  period: Ref<DashboardControllerGetDashboardParamsPeriodEnum>,
) {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  return useQuery({
    queryKey: ['dashboard', userId, period, timezone],
    queryFn: async () => {
      const { data } = await apiClient.api.dashboardControllerGetDashboard({
        period: period.value,
        timezone,
      })
      return data
    },
    enabled: () => Boolean(userId.value),
  })
}
