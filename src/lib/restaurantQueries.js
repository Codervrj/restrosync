import { supabase } from './supabase'

export async function getRestaurantByOwner(userId) {
  const { data, error } = await supabase
    .from('restaurants')
    .select('*')
    .eq('owner_id', userId)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function createRestaurant(payload) {
  const { data, error } = await supabase
    .from('restaurants')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}
