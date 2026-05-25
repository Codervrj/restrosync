import { supabase } from './supabase'

export async function getOrders(restaurantId) {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*, menus(name, price))')
    .eq('restaurant_id', restaurantId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function getTodayOrders(restaurantId) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*, menus(name, price))')
    .eq('restaurant_id', restaurantId)
    .gte('created_at', today.toISOString())
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createOrder({ table_number, items, restaurant_id }) {
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({ table_number, status: 'pending', restaurant_id })
    .select()
    .single()
  if (orderError) throw orderError

  const orderItems = items.map(item => ({
    order_id: order.id,
    menu_item_id: item.menu_item_id,
    quantity: item.quantity,
    notes: item.notes ?? null,
    restaurant_id,
  }))

  const { error: itemsError } = await supabase.from('order_items').insert(orderItems)
  if (itemsError) throw itemsError

  return order
}

export async function updateOrderStatus(id, status) {
  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteOrder(id) {
  const { error } = await supabase.from('orders').delete().eq('id', id)
  if (error) throw error
}

export function calcOrderRevenue(orders) {
  return orders.reduce((sum, order) => {
    const total = (order.order_items ?? []).reduce((s, item) => {
      return s + (item.menus?.price ?? 0) * item.quantity
    }, 0)
    return sum + total
  }, 0)
}
