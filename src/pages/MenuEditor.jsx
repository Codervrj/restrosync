import { useState } from 'react'
import AdminNav from '../components/AdminNav'
import PageHeader from '../components/PageHeader'
import GlassCard from '../components/GlassCard'
import GoldButton from '../components/GoldButton'
import Modal from '../components/Modal'
import { CardSkeleton } from '../components/LoadingSkeleton'
import { useToast } from '../components/Toast'
import {
  useCategories,
  useMenuItems,
  useAddMenuItem,
  useUpdateMenuItem,
  useDeleteMenuItem,
  useAddCategory,
  useDeleteCategory,
} from '../hooks/useMenuItems'
import { uploadDishImage } from '../lib/menuQueries'
import { formatCurrency, cn } from '../lib/utils'
import { parseError } from '../lib/errors'

const EMPTY_FORM = { name: '', price: '', description: '', category_id: '', available: true, image_url: '' }

export default function MenuEditor() {
  const toast = useToast()
  const [activeCategoryId, setActiveCategoryId] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [imageFile, setImageFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [newCatName, setNewCatName] = useState('')
  const [addingCat, setAddingCat] = useState(false)

  const { data: categories = [], isLoading: catsLoading } = useCategories()
  const { data: menuItems = [], isLoading: itemsLoading } = useMenuItems(activeCategoryId)

  const addItem = useAddMenuItem()
  const updateItem = useUpdateMenuItem()
  const deleteItem = useDeleteMenuItem()
  const addCat = useAddCategory()
  const deleteCat = useDeleteCategory()

  function openAdd() {
    setEditItem(null)
    setForm({ ...EMPTY_FORM, category_id: activeCategoryId ?? '' })
    setImageFile(null)
    setModalOpen(true)
  }

  function openEdit(item) {
    setEditItem(item)
    setForm({
      name: item.name,
      price: String(item.price),
      description: item.description ?? '',
      category_id: item.category_id,
      available: item.available,
      image_url: item.image_url ?? '',
    })
    setImageFile(null)
    setModalOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    let image_url = form.image_url
    let imageWarning = null

    if (imageFile) {
      try {
        setUploading(true)
        image_url = await uploadDishImage(imageFile)
      } catch (uploadErr) {
        imageWarning = 'Image upload failed (storage bucket missing) — dish saved without photo.'
      } finally {
        setUploading(false)
      }
    }

    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        image_url,
        category_id: form.category_id || null,
      }

      if (editItem) {
        await updateItem.mutateAsync({ id: editItem.id, updates: payload })
        toast({ message: imageWarning ?? 'Dish updated', type: imageWarning ? 'error' : 'success' })
      } else {
        await addItem.mutateAsync(payload)
        toast({ message: imageWarning ?? 'Dish added', type: imageWarning ? 'error' : 'success' })
      }
      setModalOpen(false)
    } catch (err) {
      toast({ message: parseError(err), type: 'error' })
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await deleteItem.mutateAsync(deleteTarget.id)
      toast({ message: 'Dish removed', type: 'success' })
      setDeleteTarget(null)
    } catch (err) {
      toast({ message: parseError(err), type: 'error' })
    }
  }

  async function handleAddCategory(e) {
    e.preventDefault()
    if (!newCatName.trim()) return
    try {
      await addCat.mutateAsync(newCatName.trim())
      setNewCatName('')
      setAddingCat(false)
      toast({ message: 'Category added', type: 'success' })
    } catch (err) {
      toast({ message: parseError(err), type: 'error' })
    }
  }

  async function handleDeleteCategory(cat) {
    try {
      await deleteCat.mutateAsync(cat.id)
      if (activeCategoryId === cat.id) setActiveCategoryId(null)
      toast({ message: 'Category deleted', type: 'success' })
    } catch (err) {
      toast({ message: parseError(err), type: 'error' })
    }
  }

  const isSaving = addItem.isPending || updateItem.isPending || uploading

  

  return (
    <div className="flex min-h-screen bg-obsidian">
      <AdminNav />

      <main className="flex-1 flex overflow-hidden">

        {/* Category sidebar */}
        <aside className="w-52 border-r border-gold/10 bg-surface flex flex-col">
          <div className="px-4 py-5 border-b border-gold/10 flex items-center justify-between">
            <span className="text-xs text-warm-white/40 font-sans tracking-widest uppercase">Categories</span>
            <button
              onClick={() => setAddingCat(v => !v)}
              className="text-gold/60 hover:text-gold transition-colors"
              title="Add category"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </button>
          </div>

          {addingCat && (
            <form onSubmit={handleAddCategory} className="px-3 py-2 border-b border-gold/10">
              <input
                autoFocus
                value={newCatName}
                onChange={e => setNewCatName(e.target.value)}
                placeholder="Category name"
                className="w-full bg-surface-2 border border-gold/15 rounded px-3 py-1.5 text-xs text-warm-white font-sans placeholder-warm-white/25 focus:outline-none focus:border-gold/40 mb-2"
              />
              <div className="flex gap-2">
                <GoldButton type="submit" size="sm" loading={addCat.isPending} className="flex-1">Add</GoldButton>
                <GoldButton type="button" size="sm" variant="ghost" onClick={() => setAddingCat(false)}>✕</GoldButton>
              </div>
            </form>
          )}

          <nav className="flex-1 overflow-auto py-2">
            <button
              onClick={() => setActiveCategoryId(null)}
              className={cn(
                'w-full text-left px-4 py-2.5 text-sm font-sans transition-colors',
                activeCategoryId === null
                  ? 'text-gold bg-gold/8'
                  : 'text-warm-white/50 hover:text-warm-white/80'
              )}
            >
              All Items
            </button>
            {catsLoading
              ? <div className="px-4 py-3 space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="h-3 rounded shimmer-bg" />)}</div>
              : categories.map(cat => (
                <div key={cat.id} className="flex items-center group">
                  <button
                    onClick={() => setActiveCategoryId(cat.id)}
                    className={cn(
                      'flex-1 text-left px-4 py-2.5 text-sm font-sans transition-colors',
                      activeCategoryId === cat.id
                        ? 'text-gold bg-gold/8'
                        : 'text-warm-white/50 hover:text-warm-white/80'
                    )}
                  >
                    {cat.name}
                  </button>
                  <button
                    onClick={() => handleDeleteCategory(cat)}
                    className="pr-3 text-warm-white/20 hover:text-rose opacity-0 group-hover:opacity-100 transition-all"
                    title="Delete category"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))
            }
          </nav>
        </aside>

        {/* Menu items */}
        <div className="flex-1 p-8 overflow-auto">
          <PageHeader
            title="Menu"
            subtitle={activeCategoryId ? categories.find(c => c.id === activeCategoryId)?.name : 'All items'}
            actions={<GoldButton onClick={openAdd}>+ Add Dish</GoldButton>}
          />

          {itemsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => <CardSkeleton key={i} className="h-40" />)}
            </div>
          ) : menuItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <p className="font-serif text-xl text-warm-white/30 mb-4">No dishes yet</p>
              <GoldButton variant="outline" onClick={openAdd}>Add the first dish</GoldButton>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {menuItems.map(item => (
                <GlassCard key={item.id} className="p-0 overflow-hidden">
                  {item.image_url && (
                    <img src={item.image_url} alt={item.name} className="w-full h-36 object-cover opacity-80" />
                  )}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-serif text-base text-warm-white leading-snug">{item.name}</h3>
                      <span className={cn(
                        'text-xs font-sans px-2 py-0.5 rounded-full shrink-0',
                        item.available
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-white/5 text-warm-white/30 border border-white/10'
                      )}>
                        {item.available ? 'Available' : 'Off menu'}
                      </span>
                    </div>
                    <p className="text-xs text-warm-white/40 font-sans mb-3 line-clamp-2">{item.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-gold font-sans font-medium">{formatCurrency(item.price)}</span>
                      <div className="flex gap-2">
                        <GoldButton size="sm" variant="outline" onClick={() => openEdit(item)}>Edit</GoldButton>
                        <GoldButton size="sm" variant="danger" onClick={() => setDeleteTarget(item)}>Delete</GoldButton>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Add / Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Dish' : 'New Dish'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Name">
            <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Grilled Sea Bass" className={inputCls} />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Price (₹)">
              <input required type="number" min="0" step="0.01" value={form.price}
                onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                placeholder="0.00" className={inputCls} />
            </Field>
            <Field label="Category">
              <select value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
                className={inputCls}>
                <option value="">— none —</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
          </div>

          <Field label="Description">
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              rows={3} placeholder="Brief description…" className={cn(inputCls, 'resize-none')} />
          </Field>

          <Field label="Dish Image">
            <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])}
              className="w-full text-sm text-warm-white/50 font-sans file:mr-3 file:py-1.5 file:px-3 file:rounded file:border file:border-gold/30 file:bg-gold/10 file:text-gold file:text-xs file:cursor-pointer" />
          </Field>

          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setForm(f => ({ ...f, available: !f.available }))}
              className={cn(
                'relative inline-flex h-5 w-9 shrink-0 rounded-full border transition-colors',
                form.available ? 'bg-gold border-gold' : 'bg-surface-2 border-white/10'
              )}>
              <span className={cn(
                'inline-block h-3.5 w-3.5 rounded-full bg-obsidian mt-0.5 transition-transform',
                form.available ? 'translate-x-4' : 'translate-x-0.5'
              )} />
            </button>
            <span className="text-xs text-warm-white/50 font-sans">Available on menu</span>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <GoldButton type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</GoldButton>
            <GoldButton type="submit" loading={isSaving}>{editItem ? 'Save Changes' : 'Add Dish'}</GoldButton>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Remove Dish" className="max-w-sm">
        <p className="text-sm text-warm-white/60 font-sans mb-6">
          Remove <span className="text-warm-white">{deleteTarget?.name}</span> from the menu? This cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <GoldButton variant="ghost" onClick={() => setDeleteTarget(null)}>Cancel</GoldButton>
          <GoldButton variant="danger" loading={deleteItem.isPending} onClick={handleDelete}>Remove</GoldButton>
        </div>
      </Modal>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-1.5">{label}</label>
      {children}
    </div>
  )
}

const inputCls = 'w-full bg-surface-2 border border-gold/15 rounded px-3 py-2.5 text-sm text-warm-white font-sans placeholder-warm-white/20 focus:outline-none focus:border-gold/40 transition-colors'
