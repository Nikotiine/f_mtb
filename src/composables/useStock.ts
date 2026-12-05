import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { createStock, getStocks, updateStock } from '@/services/stock.service.ts'
import type { AmmunitionStockDto } from '@/api/Api.ts'

export function useStocks() {
  return useQuery({
    queryKey: ['stocks'],
    queryFn: getStocks,
  })
}
export function useCreateStockMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createStock,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stocks'] })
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
    },
  })
}
