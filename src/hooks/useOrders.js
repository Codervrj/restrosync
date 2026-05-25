import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthContext } from '../context/AuthContext'
import {
  getOrders,
  getTodayOrders,
  createOrder,
  updateOrderStatus,
  deleteOrder,
} from '../lib/orderQueries'

export function useOrders() {
  const { restaurantId } = useAuthContext()
  return useQuery({
    queryKey: ['orders', restaurantId],
    queryFn: () => getOrders(restaurantId),
    refetchInterval: 30_000,
    enabled: !!restaurantId,
  })
}

export function useTodayOrders() {
  const { restaurantId } = useAuthContext()
  return useQuery({
    queryKey: ['orders', restaurantId, 'today'],
    queryFn: () => getTodayOrders(restaurantId),
    refetchInterval: 30_000,
    enabled: !!restaurantId,
  })
}

export function useCreateOrder() {
  const { restaurantId } = useAuthContext()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ table_number, items }) => createOrder({ table_number, items, restaurant_id: restaurantId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders', restaurantId] }),
  })
}

export function useUpdateOrderStatus() {
  const { restaurantId } = useAuthContext()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }) => updateOrderStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders', restaurantId] }),
  })
}

export function useDeleteOrder() {
  const { restaurantId } = useAuthContext()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: deleteOrder,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders', restaurantId] }),
  })
}
