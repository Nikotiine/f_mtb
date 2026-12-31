import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import {
  createStock,
  deleteStock,
  getStockPractices,
  getStocks,
  updateStock,
} from '@/services/stock.service.ts'
import type { AmmunitionStockDto, StockByPracticeFilter } from '@/api/Api.ts'
import type { Ref } from 'vue'

export function useStocks() {
  return useQuery({
    queryKey: ['stocks'],
    queryFn: getStocks,
  })
}
export function useStockPractices(filters: Ref<StockByPracticeFilter>) {
  return useQuery({
    queryKey: ['stockPractices', filters],
    queryFn: () => getStockPractices(filters.value),
  })
}
export function useCreateStockMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createStock,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stocks'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateStockMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: { id: number; stock: AmmunitionStockDto }) =>
      updateStock(payload.id, payload.stock),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stocks'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ['stocks'] })
    },
  })
}

export function useDeleteStockMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteStock,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['stocks'] }),
        queryClient.invalidateQueries({ queryKey: ['ammunitions'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ]),
  })
}
