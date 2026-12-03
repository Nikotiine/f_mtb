import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { createStock, getStocks } from '@/services/stock.service.ts'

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
