import { supabase } from './supabase'

export async function getCategories(restaurantId) {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data
}

export async function addCategory(name, restaurantId) {
  const { data, error } = await supabase
    .from('categories')
    .insert({ name, restaurant_id: restaurantId })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateCategory(id, name) {
  const { data, error } = await supabase
    .from('categories')
    .update({ name })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteCategory(id) {
  const { error } = await supabase.from('categories').delete().eq('id', id)
  if (error) throw error
}

export async function getMenuItems(restaurantId, categoryId) {
  let query = supabase
    .from('menus')
    .select('*, categories(name)')
    .eq('restaurant_id', restaurantId)
    .order('name', { ascending: true })
  if (categoryId) query = query.eq('category_id', categoryId)
  const { data, error } = await query
  if (error) throw error
  return data
}

export async function addMenuItem(item) {
  const { data, error } = await supabase
    .from('menus')
    .insert(item)
    .select('*, categories(name)')
    .single()
  if (error) throw error
  return data
}

export async function updateMenuItem(id, updates) {
  const { data, error } = await supabase
    .from('menus')
    .update(updates)
    .eq('id', id)
    .select('*, categories(name)')
    .single()
  if (error) throw error
  return data
}

export async function deleteMenuItem(id) {
  const { error } = await supabase.from('menus').delete().eq('id', id)
  if (error) throw error
}

export async function uploadDishImage(file) {
  const ext = file.name.split('.').pop()
  const path = `dishes/${Date.now()}.${ext}`
  const { error } = await supabase.storage.from('images').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  })
  if (error) throw error
  const { data } = supabase.storage.from('images').getPublicUrl(path)
  return data.publicUrl
}
