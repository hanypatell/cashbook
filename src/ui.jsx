import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'

// Bottom sheet that slides up from the bottom of the screen.
export function Sheet({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 animate-fade" onClick={onClose}>
      <div className="w-full max-w-lg rounded-t-3xl bg-white safe-bottom animate-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="press grid size-9 place-items-center rounded-full bg-black/5" aria-label="Close"><X size={18} /></button>
        </div>
        <div className="max-h-[78dvh] overflow-y-auto px-5 pb-3">{children}</div>
      </div>
    </div>
  )
}

// Small centred box for confirmations and names.
export function Dialog({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-6 animate-fade" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl animate-pop" onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-2 text-lg font-semibold">{title}</h2>
        {children}
      </div>
    </div>
  )
}

export function Confirm({ title, message, confirmLabel = 'Delete', danger = true, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false)
  return (
    <Dialog title={title} onClose={busy ? undefined : onClose}>
      <p className="mb-5 text-[15px] text-ink/80">{message}</p>
      <div className="flex justify-end gap-2">
        <button disabled={busy} onClick={onClose} className="press rounded-xl px-4 py-2.5 font-medium text-ink/70">Cancel</button>
        <button
          disabled={busy}
          onClick={async () => { setBusy(true); try { await onConfirm() } finally { setBusy(false) } }}
          className={`press rounded-xl px-4 py-2.5 font-semibold text-white disabled:opacity-60 ${danger ? 'bg-out' : 'bg-brand'}`}
        >{busy ? 'Please wait…' : confirmLabel}</button>
      </div>
    </Dialog>
  )
}

export function NameDialog({ title, initial = '', saveLabel = 'Save', onSave, onClose }) {
  const [name, setName] = useState(initial)
  const ref = useRef(null)
  useEffect(() => { ref.current?.focus() }, [])
  const submit = (e) => { e.preventDefault(); const n = name.trim(); if (n) onSave(n) }
  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={submit}>
        <input
          ref={ref} value={name} onChange={(e) => setName(e.target.value)} maxLength={60}
          placeholder="Book name, e.g. Ravi 2026"
          className="mb-5 w-full rounded-xl border border-black/15 px-3 py-3 text-base outline-none focus:border-brand"
        />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="press rounded-xl px-4 py-2.5 font-medium text-ink/70">Cancel</button>
          <button disabled={!name.trim()} className="press rounded-xl bg-brand px-4 py-2.5 font-semibold text-white disabled:opacity-50">{saveLabel}</button>
        </div>
      </form>
    </Dialog>
  )
}
