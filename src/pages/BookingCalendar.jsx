import { useState } from 'react'
import AdminNav from '../components/AdminNav'
import PageHeader from '../components/PageHeader'
import GlassCard from '../components/GlassCard'
import GoldButton from '../components/GoldButton'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import { CardSkeleton } from '../components/LoadingSkeleton'
import { useToast } from '../components/Toast'
import { useBookings, useUpdateBookingStatus, useDeleteBooking, useCreateBooking } from '../hooks/useBookings'
import { formatDate, cn } from '../lib/utils'
import { parseError } from '../lib/errors'

const TIMES = [
  '12:00','12:30','13:00','13:30','14:00','14:30',
  '19:00','19:30','20:00','20:30','21:00','21:30','22:00',
]
const EMPTY_BOOKING = { name: '', email: '', phone: '', date: '', time: '', party_size: '2', notes: '' }

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

function buildCalendar(year, month) {
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)
  return cells
}

function toDateStr(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export default function BookingCalendar() {
  const toast = useToast()
  const today = new Date()
  const [view, setView] = useState('list')
  const [calYear, setCalYear] = useState(today.getFullYear())
  const [calMonth, setCalMonth] = useState(today.getMonth())
  const [selectedDate, setSelectedDate] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [newBookingOpen, setNewBookingOpen] = useState(false)
  const [newForm, setNewForm] = useState(EMPTY_BOOKING)
  const [formError, setFormError] = useState('')

  const { data: bookings = [], isLoading } = useBookings()
  const updateStatus = useUpdateBookingStatus()
  const deleteBooking = useDeleteBooking()
  const createBooking = useCreateBooking()

  function setField(field) {
    return e => setNewForm(f => ({ ...f, [field]: e.target.value }))
  }

  async function handleCreateBooking(e) {
    e.preventDefault()
    setFormError('')
    try {
      await createBooking.mutateAsync({ ...newForm, party_size: parseInt(newForm.party_size) })
      toast({ message: 'Booking added', type: 'success' })
      setNewBookingOpen(false)
      setNewForm(EMPTY_BOOKING)
    } catch (err) {
      setFormError(parseError(err))
    }
  }

  const cells = buildCalendar(calYear, calMonth)

  function bookingsForDay(day) {
    const d = toDateStr(calYear, calMonth, day)
    return bookings.filter(b => b.date === d)
  }

  const displayBookings = selectedDate
    ? bookings.filter(b => b.date === selectedDate)
    : bookings

  async function handleStatus(id, status) {
    try {
      await updateStatus.mutateAsync({ id, status })
      toast({ message: `Booking ${status}`, type: 'success' })
    } catch (err) {
      toast({ message: parseError(err), type: 'error' })
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await deleteBooking.mutateAsync(deleteTarget.id)
      toast({ message: 'Booking deleted', type: 'success' })
      setDeleteTarget(null)
    } catch (err) {
      toast({ message: parseError(err), type: 'error' })
    }
  }

  function prevMonth() {
    if (calMonth === 0) { setCalYear(y => y - 1); setCalMonth(11) }
    else setCalMonth(m => m - 1)
  }
  function nextMonth() {
    if (calMonth === 11) { setCalYear(y => y + 1); setCalMonth(0) }
    else setCalMonth(m => m + 1)
  }

  return (
    <div className="flex min-h-screen bg-obsidian">
      <AdminNav />

      <main className="flex-1 p-8 overflow-auto">
        <PageHeader
          title="Bookings"
          subtitle={`${bookings.length} total`}
          actions={<>
            <GoldButton onClick={() => setNewBookingOpen(true)}>+ New Booking</GoldButton>
            <div className="flex items-center gap-2 bg-surface-2 rounded border border-white/8 p-1">

              {['list', 'calendar'].map(v => (
                <button key={v} onClick={() => setView(v)}
                  className={cn(
                    'px-3 py-1.5 rounded text-xs font-sans capitalize transition-all',
                    view === v ? 'bg-gold/15 text-gold border border-gold/20' : 'text-warm-white/40 hover:text-warm-white/70'
                  )}>
                  {v}
                </button>
              ))}
            </div>
          </>}
        />

        {view === 'calendar' ? (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Calendar grid */}
            <GlassCard className="xl:col-span-2 p-0 overflow-hidden">
              <div className="px-6 py-4 border-b border-gold/10 flex items-center justify-between">
                <button onClick={prevMonth} className="text-warm-white/40 hover:text-warm-white transition-colors p-1">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                  </svg>
                </button>
                <h3 className="font-serif text-lg font-light text-warm-white">
                  {MONTHS[calMonth]} {calYear}
                </h3>
                <button onClick={nextMonth} className="text-warm-white/40 hover:text-warm-white transition-colors p-1">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                  </svg>
                </button>
              </div>

              <div className="p-4">
                <div className="grid grid-cols-7 mb-2">
                  {DAYS.map(d => (
                    <div key={d} className="text-center text-[11px] text-warm-white/25 font-sans tracking-widest py-2">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {cells.map((day, i) => {
                    if (!day) return <div key={i} />
                    const dateStr = toDateStr(calYear, calMonth, day)
                    const dayBookings = bookingsForDay(day)
                    const isToday = dateStr === today.toISOString().split('T')[0]
                    const isSelected = selectedDate === dateStr

                    return (
                      <button key={i} onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                        className={cn(
                          'aspect-square flex flex-col items-center justify-start pt-1.5 rounded text-sm font-sans transition-all',
                          isSelected ? 'bg-gold/15 border border-gold/30 text-gold' :
                          isToday ? 'border border-gold/20 text-warm-white' :
                          'text-warm-white/60 hover:bg-white/5'
                        )}>
                        <span className="text-xs leading-none">{day}</span>
                        {dayBookings.length > 0 && (
                          <span className="mt-1 text-[9px] bg-gold/20 text-gold rounded-full px-1.5 leading-4">
                            {dayBookings.length}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            </GlassCard>

            {/* Day bookings */}
            <div>
              <h3 className="font-serif text-base text-warm-white/60 mb-4">
                {selectedDate ? formatDate(selectedDate) : 'All bookings'}
              </h3>
              {isLoading
                ? <CardSkeleton />
                : displayBookings.length === 0
                  ? <p className="text-sm text-warm-white/25 font-sans">No bookings</p>
                  : <div className="space-y-3">
                      {displayBookings.map(b => <BookingCard key={b.id} booking={b} onStatus={handleStatus} onDelete={() => setDeleteTarget(b)} />)}
                    </div>
              }
            </div>
          </div>
        ) : (
          /* List view */
          <GlassCard className="p-0 overflow-hidden">
            <table className="w-full text-sm font-sans">
              <thead>
                <tr className="border-b border-white/5">
                  {['Guest','Party','Date','Time','Status',''].map((h, i) => (
                    <th key={i} className="text-left px-6 py-3 text-[11px] text-warm-white/30 tracking-widest uppercase font-normal">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading
                  ? <tr><td colSpan={6} className="px-6 py-8"><CardSkeleton /></td></tr>
                  : bookings.length === 0
                    ? <tr><td colSpan={6} className="px-6 py-10 text-center text-warm-white/25">No bookings yet</td></tr>
                    : bookings.map(b => (
                        <tr key={b.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                          <td className="px-6 py-3">
                            <p className="text-warm-white/80">{b.name}</p>
                            <p className="text-warm-white/30 text-xs">{b.email}</p>
                          </td>
                          <td className="px-6 py-3 text-warm-white/50">{b.party_size} guests</td>
                          <td className="px-6 py-3 text-warm-white/50">{formatDate(b.date)}</td>
                          <td className="px-6 py-3 text-warm-white/50">{b.time}</td>
                          <td className="px-6 py-3"><StatusBadge status={b.status} type="booking" /></td>
                          <td className="px-6 py-3">
                            <div className="flex items-center gap-2">
                              {b.status === 'pending' && (
                                <GoldButton size="sm" variant="outline" onClick={() => handleStatus(b.id, 'confirmed')}>Confirm</GoldButton>
                              )}
                              {b.status !== 'cancelled' && (
                                <GoldButton size="sm" variant="ghost" onClick={() => handleStatus(b.id, 'cancelled')}>Cancel</GoldButton>
                              )}
                              <GoldButton size="sm" variant="danger" onClick={() => setDeleteTarget(b)}>Delete</GoldButton>
                            </div>
                          </td>
                        </tr>
                      ))
                }
              </tbody>
            </table>
          </GlassCard>
        )}
      </main>

      {/* New Booking Modal */}
      <Modal open={newBookingOpen} onClose={() => { setNewBookingOpen(false); setFormError('') }} title="New Booking">
        <form onSubmit={handleCreateBooking} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <BField label="Guest Name">
              <input required value={newForm.name} onChange={setField('name')} placeholder="Full name" className={iCls} />
            </BField>
            <BField label="Party Size">
              <input required type="number" min="1" max="20" value={newForm.party_size} onChange={setField('party_size')} className={iCls} />
            </BField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <BField label="Email">
              <input required type="email" value={newForm.email} onChange={setField('email')} placeholder="guest@email.com" className={iCls} />
            </BField>
            <BField label="Phone">
              <input required value={newForm.phone} onChange={setField('phone')} placeholder="+91 98765 43210" className={iCls} />
            </BField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <BField label="Date">
              <input required type="date" value={newForm.date} onChange={setField('date')} className={iCls} />
            </BField>
            <BField label="Time">
              <select required value={newForm.time} onChange={setField('time')} className={iCls}>
                <option value="">Select time</option>
                <optgroup label="Lunch">
                  {TIMES.filter(t => t < '15:00').map(t => <option key={t} value={t}>{t}</option>)}
                </optgroup>
                <optgroup label="Dinner">
                  {TIMES.filter(t => t >= '19:00').map(t => <option key={t} value={t}>{t}</option>)}
                </optgroup>
              </select>
            </BField>
          </div>
          <BField label="Notes (optional)">
            <textarea value={newForm.notes} onChange={setField('notes')} rows={2} placeholder="Special requests…" className={`${iCls} resize-none`} />
          </BField>
          {formError && <p className="text-xs text-rose font-sans py-2 px-3 bg-rose/10 border border-rose/20 rounded">{formError}</p>}
          <div className="flex justify-end gap-3 pt-1">
            <GoldButton type="button" variant="ghost" onClick={() => setNewBookingOpen(false)}>Cancel</GoldButton>
            <GoldButton type="submit" loading={createBooking.isPending}>Add Booking</GoldButton>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Booking" className="max-w-sm">
        <p className="text-sm text-warm-white/60 font-sans mb-6">
          Delete booking for <span className="text-warm-white">{deleteTarget?.name}</span>? This cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <GoldButton variant="ghost" onClick={() => setDeleteTarget(null)}>Cancel</GoldButton>
          <GoldButton variant="danger" loading={deleteBooking.isPending} onClick={handleDelete}>Delete</GoldButton>
        </div>
      </Modal>
    </div>
  )
}

function BField({ label, children }) {
  return (
    <div>
      <label className="block text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-1.5">{label}</label>
      {children}
    </div>
  )
}

const iCls = 'w-full bg-surface-2 border border-gold/15 rounded px-3 py-2.5 text-sm text-warm-white font-sans placeholder-warm-white/20 focus:outline-none focus:border-gold/40 transition-colors'

function BookingCard({ booking, onStatus, onDelete }) {
  return (
    <GlassCard className="p-4">
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="text-sm text-warm-white font-sans">{booking.name}</p>
          <p className="text-xs text-warm-white/35 font-sans">{booking.time} · {booking.party_size} guests</p>
        </div>
        <StatusBadge status={booking.status} type="booking" />
      </div>
      {booking.notes && <p className="text-xs text-warm-white/30 font-sans italic mb-3">"{booking.notes}"</p>}
      <div className="flex gap-2">
        {booking.status === 'pending' && (
          <GoldButton size="sm" variant="outline" onClick={() => onStatus(booking.id, 'confirmed')}>Confirm</GoldButton>
        )}
        {booking.status !== 'cancelled' && (
          <GoldButton size="sm" variant="ghost" onClick={() => onStatus(booking.id, 'cancelled')}>Cancel</GoldButton>
        )}
        <GoldButton size="sm" variant="danger" onClick={onDelete}>Delete</GoldButton>
      </div>
    </GlassCard>
  )
}
