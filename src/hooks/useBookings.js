import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthContext } from '../context/AuthContext'
import {
  getBookings,
  getTodayBookings,
  createBooking,
  updateBookingStatus,
  deleteBooking,
} from '../lib/bookingQueries'

export function useBookings(date) {
  const { restaurantId } = useAuthContext()
  return useQuery({
    queryKey: ['bookings', restaurantId, date ?? 'all'],
    queryFn: () => getBookings(restaurantId, date ? { date } : {}),
    enabled: !!restaurantId,
  })
}

export function useTodayBookings() {
  const { restaurantId } = useAuthContext()
  return useQuery({
    queryKey: ['bookings', restaurantId, 'today'],
    queryFn: () => getTodayBookings(restaurantId),
    enabled: !!restaurantId,
  })
}

export function useCreateBooking() {
  const { restaurantId } = useAuthContext()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: booking => createBooking({ ...booking, restaurant_id: restaurantId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings', restaurantId] }),
  })
}

export function useUpdateBookingStatus() {
  const { restaurantId } = useAuthContext()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }) => updateBookingStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings', restaurantId] }),
  })
}

export function useDeleteBooking() {
  const { restaurantId } = useAuthContext()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: deleteBooking,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings', restaurantId] }),
  })
}
