import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthContext } from '../context/AuthContext'
import {
  getCategories,
  getMenuItems,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  addCategory,
  updateCategory,
  deleteCategory,
} from '../lib/menuQueries'

export function useCategories() {
  const { restaurantId } = useAuthContext()
  return useQuery({
    queryKey: ['categories', restaurantId],
    queryFn: () => getCategories(restaurantId),
    enabled: !!restaurantId,
  })
}

export function useMenuItems(categoryId) {
  const { restaurantId } = useAuthContext()
  return useQuery({
    queryKey: ['menus', restaurantId, categoryId ?? 'all'],
    queryFn: () => getMenuItems(restaurantId, categoryId),
    enabled: !!restaurantId,
  })
}

export function useAddMenuItem() {
  const { restaurantId } = useAuthContext()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: item => addMenuItem({ ...item, restaurant_id: restaurantId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['menus', restaurantId] }),
  })
}

export function useUpdateMenuItem() {
  const { restaurantId } = useAuthContext()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, updates }) => updateMenuItem(id, updates),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['menus', restaurantId] }),
  })
}

export function useDeleteMenuItem() {
  const { restaurantId } = useAuthContext()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: deleteMenuItem,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['menus', restaurantId] }),
  })
}

export function useAddCategory() {
  const { restaurantId } = useAuthContext()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: name => addCategory(name, restaurantId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categories', restaurantId] }),
  })
}

export function useUpdateCategory() {
  const { restaurantId } = useAuthContext()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, name }) => updateCategory(id, name),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categories', restaurantId] }),
  })
}

export function useDeleteCategory() {
  const { restaurantId } = useAuthContext()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories', restaurantId] })
      qc.invalidateQueries({ queryKey: ['menus', restaurantId] })
    },
  })
}
