import { supabase } from './supabase'

export async function getBookings(restaurantId, { date } = {}) {
  let query = supabase
    .from('bookings')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('date', { ascending: true })
    .order('time', { ascending: true })
  if (date) query = query.eq('date', date)
  const { data, error } = await query
  if (error) throw error
  return data
}

export async function getTodayBookings(restaurantId) {
  const today = new Date().toISOString().split('T')[0]
  return getBookings(restaurantId, { date: today })
}

export async function createBooking(booking) {
  const { data, error } = await supabase
    .from('bookings')
    .insert({ ...booking, status: 'pending' })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateBookingStatus(id, status) {
  const { data, error } = await supabase
    .from('bookings')
    .update({ status })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteBooking(id) {
  const { error } = await supabase.from('bookings').delete().eq('id', id)
  if (error) throw error
}
