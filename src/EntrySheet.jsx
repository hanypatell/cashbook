import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Confirm, Sheet } from './ui'
import { today } from './util'

export default function EntrySheet({ type: startType, entry, onSave, onDelete, onClose }) {
  const [type, setType] = useState(entry?.type || startType)
  const [amount, setAmount] = useState(entry ? String(entry.amount) : '')
  const [remark, setRemark] = useState(entry?.remark || '')
  const [date, setDate] = useState(entry?.date || today())
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    const value = Number(amount.replace(/,/g, ''))
    if (amount.trim() === '' || !Number.isFinite(value) || value < 0) { setError('Enter a valid amount.'); return }
    if (value === 0 && !remark.trim()) { setError('Add a remark for a ₹0 note.'); return }
    if (!date) { setError('Pick a date.'); return }
    onSave({ type, amount: Math.round(value * 100) / 100, remark: remark.trim(), date }, entry?.id)
  }

  const isIn = type === 'in'
  return (
    <Sheet title={entry ? 'Edit entry' : isIn ? 'Cash In' : 'Cash Out'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4 pt-1">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-black/5 p-1">
          <button type="button" onClick={() => setType('in')} className={`rounded-lg py-2.5 font-semibold ${isIn ? 'bg-in text-white' : 'text-ink/60'}`}>Cash In</button>
          <button type="button" onClick={() => setType('out')} className={`rounded-lg py-2.5 font-semibold ${!isIn ? 'bg-out text-white' : 'text-ink/60'}`}>Cash Out</button>
        </div>

        <label className="block">
          <span className="mb-1 block text-sm text-muted">Amount (₹)</span>
          <input
            autoFocus={!entry} inputMode="decimal" value={amount}
            onChange={(e) => { setAmount(e.target.value.replace(/[^\d.,]/g, '')); setError('') }}
            placeholder="0"
            className={`num w-full rounded-xl border border-black/15 px-4 py-3 text-2xl font-semibold outline-none ${isIn ? 'text-in focus:border-in' : 'text-out focus:border-out'}`}
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm text-muted">Remark</span>
          <textarea
            value={remark} onChange={(e) => { setRemark(e.target.value); setError('') }} rows={2} maxLength={500}
            placeholder="e.g. Tel na dabba na aapya"
            className="w-full resize-none rounded-xl border border-black/15 px-4 py-3 text-base outline-none focus:border-brand"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm text-muted">Date</span>
          <input
            type="date" value={date} onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-base outline-none focus:border-brand"
          />
        </label>

        {error && <p className="rounded-lg bg-out/10 px-3 py-2 text-sm text-out">{error}</p>}

        <div className="flex gap-2 pt-1">
          {entry && (
            <button type="button" onClick={() => setConfirmDelete(true)} className="press grid w-14 place-items-center rounded-xl bg-out/10 text-out" aria-label="Delete entry">
              <Trash2 size={20} />
            </button>
          )}
          <button className={`press flex-1 rounded-xl py-3.5 font-semibold text-white ${isIn ? 'bg-in' : 'bg-out'}`}>
            {entry ? 'Save changes' : 'Save'}
          </button>
        </div>
      </form>

      {confirmDelete && (
        <Confirm
          title="Delete this entry?"
          message="It will be removed from this book and the balance will change."
          onConfirm={() => onDelete(entry.id)}
          onClose={() => setConfirmDelete(false)}
        />
      )}
    </Sheet>
  )
}
