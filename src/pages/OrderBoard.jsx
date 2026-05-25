import { useState } from 'react'
import { useAuthContext } from '../context/AuthContext'
import AdminNav from '../components/AdminNav'
import PageHeader from '../components/PageHeader'
import GlassCard from '../components/GlassCard'
import GoldButton from '../components/GoldButton'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import { CardSkeleton } from '../components/LoadingSkeleton'
import { useToast } from '../components/Toast'
import { useOrders, useUpdateOrderStatus, useCreateOrder, useDeleteOrder } from '../hooks/useOrders'
import { useMenuItems } from '../hooks/useMenuItems'
import { timeElapsed, formatCurrency, cn } from '../lib/utils'
import { parseError } from '../lib/errors'

const STATUSES = ['pending', 'preparing', 'served']
const NEXT = { pending: 'preparing', preparing: 'served' }
const NEXT_LABEL = { pending: 'Start Preparing', preparing: 'Mark Served' }

const COLUMN_STYLES = {
  pending: 'border-t-amber-400/60',
  preparing: 'border-t-blue-400/60',
  served: 'border-t-emerald-400/60',
}

function TableGrid({ totalTables, occupiedTables, selected, onSelect }) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {Array.from({ length: totalTables }, (_, i) => i + 1).map(n => {
        const occupied = occupiedTables.includes(n)
        const isSelected = selected === n
        return (
          <button
            key={n}
            type="button"
            disabled={occupied}
            onClick={() => onSelect(n)}
            className={cn(
              'h-10 rounded text-sm font-sans border transition-all duration-150',
              occupied
                ? 'bg-surface-2 border-white/10 text-warm-white/20 cursor-not-allowed'
                : isSelected
                  ? 'bg-gold/20 border-gold/50 text-gold'
                  : 'bg-surface-2 border-white/10 text-warm-white/60 hover:border-gold/30 hover:text-warm-white/90'
            )}
          >
            {n}
          </button>
        )
      })}
    </div>
  )
}

export default function OrderBoard() {
  const toast = useToast()
  const { restaurant } = useAuthContext()
  const { data: orders = [], isLoading } = useOrders()
  const { data: menuItems = [] } = useMenuItems()
  const updateStatus = useUpdateOrderStatus()
  const createOrder = useCreateOrder()
  const deleteOrder = useDeleteOrder()

  const [newOrderOpen, setNewOrderOpen] = useState(false)
  const [tableNumber, setTableNumber] = useState(null)
  const [cart, setCart] = useState([])
  const [deleteTarget, setDeleteTarget] = useState(null)

  const grouped = STATUSES.reduce((acc, s) => {
    acc[s] = orders.filter(o => o.status === s)
    return acc
  }, {})

  const occupiedTables = orders
    .filter(o => o.status === 'pending' || o.status === 'preparing')
    .map(o => o.table_number)

  const totalTables = restaurant?.total_tables ?? 10

  async function handleAdvance(order) {
    const next = NEXT[order.status]
    if (!next) return
    try {
      await updateStatus.mutateAsync({ id: order.id, status: next })
    } catch (err) {
      toast({ message: parseError(err), type: 'error' })
    }
  }

  function addToCart(item) {
    setCart(prev => {
      const existing = prev.find(c => c.menu_item_id === item.id)
      if (existing) return prev.map(c => c.menu_item_id === item.id ? { ...c, quantity: c.quantity + 1 } : c)
      return [...prev, { menu_item_id: item.id, name: item.name, price: item.price, quantity: 1, notes: '' }]
    })
  }

  function removeFromCart(id) {
    setCart(prev => prev.filter(c => c.menu_item_id !== id))
  }

  function adjustQty(id, delta) {
    setCart(prev => prev
      .map(c => c.menu_item_id === id ? { ...c, quantity: c.quantity + delta } : c)
      .filter(c => c.quantity > 0)
    )
  }

  async function handleCreateOrder(e) {
    e.preventDefault()
    if (tableNumber === null || cart.length === 0) return
    try {
      await createOrder.mutateAsync({ table_number: tableNumber, items: cart })
      toast({ message: `Order created for Table ${tableNumber}`, type: 'success' })
      setNewOrderOpen(false)
      setTableNumber(null)
      setCart([])
    } catch (err) {
      toast({ message: parseError(err), type: 'error' })
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await deleteOrder.mutateAsync(deleteTarget.id)
      toast({ message: 'Order deleted', type: 'success' })
      setDeleteTarget(null)
    } catch (err) {
      toast({ message: parseError(err), type: 'error' })
    }
  }

  const cartTotal = cart.reduce((s, c) => s + c.price * c.quantity, 0)

  return (
    <div className="flex min-h-screen bg-obsidian">
      <AdminNav />

      <main className="flex-1 p-8 overflow-auto">
        <PageHeader
          title="Live Orders"
          subtitle={`${orders.length} total today`}
          actions={<GoldButton onClick={() => setNewOrderOpen(true)}>+ New Order</GoldButton>}
        />

        {isLoading ? (
          <div className="grid grid-cols-3 gap-6">
            {STATUSES.map(s => (
              <div key={s} className="space-y-3">
                <div className="h-5 w-24 rounded shimmer-bg mb-4" />
                {[...Array(2)].map((_, i) => <CardSkeleton key={i} />)}
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STATUSES.map(status => (
              <div key={status}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-serif text-lg font-light text-warm-white capitalize">{status}</h2>
                  <span className="text-xs text-warm-white/30 font-sans bg-surface-2 px-2 py-0.5 rounded-full border border-white/5">
                    {grouped[status].length}
                  </span>
                </div>

                <div className="space-y-3 min-h-[120px]">
                  {grouped[status].length === 0 && (
                    <div className="border border-dashed border-white/10 rounded p-6 text-center text-sm text-warm-white/20 font-sans">
                      No {status} orders
                    </div>
                  )}
                  {grouped[status].map(order => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      columnStyle={COLUMN_STYLES[status]}
                      onAdvance={() => handleAdvance(order)}
                      onDelete={() => setDeleteTarget(order)}
                      advancing={updateStatus.isPending && updateStatus.variables?.id === order.id}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* New Order Modal */}
      <Modal open={newOrderOpen} onClose={() => { setNewOrderOpen(false); setTableNumber(null); setCart([]) }} title="New Order" className="max-w-2xl">
        <form onSubmit={handleCreateOrder}>
          <div className="mb-5">
            <label className="block text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-2">
              Select Table
              {tableNumber !== null && (
                <span className="ml-2 text-gold normal-case tracking-normal">— Table {tableNumber} selected</span>
              )}
            </label>
            <TableGrid
              totalTables={totalTables}
              occupiedTables={occupiedTables}
              selected={tableNumber}
              onSelect={setTableNumber}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Menu items */}
            <div>
              <p className="text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-2">Menu</p>
              <div className="h-64 overflow-auto space-y-1 pr-1">
                {menuItems.filter(m => m.available).map(item => (
                  <button
                    key={item.id} type="button"
                    onClick={() => addToCart(item)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded text-sm font-sans text-left hover:bg-white/5 transition-colors border border-transparent hover:border-gold/10"
                  >
                    <span className="text-warm-white/80">{item.name}</span>
                    <span className="text-gold/80 text-xs">{formatCurrency(item.price)}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Cart */}
            <div>
              <p className="text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-2">Order</p>
              <div className="h-64 overflow-auto space-y-1 pr-1">
                {cart.length === 0 && (
                  <p className="text-xs text-warm-white/25 font-sans pt-4 text-center">Select items from the menu</p>
                )}
                {cart.map(c => (
                  <div key={c.menu_item_id} className="flex items-center gap-2 px-3 py-2 rounded bg-surface-2 border border-white/5">
                    <span className="flex-1 text-sm text-warm-white/80 font-sans truncate">{c.name}</span>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => adjustQty(c.menu_item_id, -1)}
                        className="w-5 h-5 rounded bg-surface-3 text-warm-white/60 hover:text-warm-white text-xs flex items-center justify-center">−</button>
                      <span className="text-xs text-warm-white font-sans w-4 text-center">{c.quantity}</span>
                      <button type="button" onClick={() => adjustQty(c.menu_item_id, 1)}
                        className="w-5 h-5 rounded bg-surface-3 text-warm-white/60 hover:text-warm-white text-xs flex items-center justify-center">+</button>
                    </div>
                    <button type="button" onClick={() => removeFromCart(c.menu_item_id)}
                      className="text-warm-white/20 hover:text-rose text-xs ml-1">✕</button>
                  </div>
                ))}
              </div>
              {cart.length > 0 && (
                <div className="mt-2 pt-2 border-t border-gold/10 flex justify-between text-sm font-sans">
                  <span className="text-warm-white/40">Total</span>
                  <span className="text-gold">{formatCurrency(cartTotal)}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <GoldButton type="button" variant="ghost" onClick={() => { setNewOrderOpen(false); setTableNumber(null); setCart([]) }}>Cancel</GoldButton>
            <GoldButton type="submit" loading={createOrder.isPending} disabled={tableNumber === null || cart.length === 0}>
              Place Order
            </GoldButton>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Order" className="max-w-sm">
        <p className="text-sm text-warm-white/60 font-sans mb-6">
          Delete order for <span className="text-warm-white">Table {deleteTarget?.table_number}</span>? This cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <GoldButton variant="ghost" onClick={() => setDeleteTarget(null)}>Cancel</GoldButton>
          <GoldButton variant="danger" loading={deleteOrder.isPending} onClick={handleDelete}>Delete</GoldButton>
        </div>
      </Modal>
    </div>
  )
}

function OrderCard({ order, columnStyle, onAdvance, onDelete, advancing }) {
  const items = order.order_items ?? []
  const total = items.reduce((s, i) => s + (i.menus?.price ?? 0) * i.quantity, 0)
  const canAdvance = !!NEXT[order.status]

  return (
    <GlassCard className={cn('p-0 overflow-hidden border-t-2', columnStyle)}>
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-start justify-between mb-2">
          <div>
            <span className="text-base font-serif text-warm-white">Table {order.table_number}</span>
            <p className="text-xs text-warm-white/35 font-sans mt-0.5">{timeElapsed(order.created_at)}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <ul className="space-y-0.5 mb-3">
          {items.map((item, i) => (
            <li key={i} className="flex justify-between text-xs font-sans text-warm-white/55">
              <span>{item.quantity}× {item.menus?.name}</span>
              <span className="text-warm-white/35">{formatCurrency((item.menus?.price ?? 0) * item.quantity)}</span>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between pt-2 border-t border-white/5">
          <span className="text-xs font-sans text-gold">{formatCurrency(total)}</span>
          <div className="flex gap-2">
            <button onClick={onDelete}
              className="text-[11px] font-sans text-warm-white/25 hover:text-rose transition-colors px-1">
              Delete
            </button>
            {canAdvance && (
              <GoldButton size="sm" loading={advancing} onClick={onAdvance}>
                {NEXT_LABEL[order.status]}
              </GoldButton>
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  )
}
