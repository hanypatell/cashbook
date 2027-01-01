import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, Search, X, BookOpen } from 'lucide-react'
import { createBook, deleteEntry, saveEntry, watchBooks, watchEntries } from './data'
import { friendlyError, groupByDate, money, shortDate, totals, withBalance } from './util'
import { toast } from './toast'
import { NameDialog } from './ui'
import EntrySheet from './EntrySheet'
import BooksSheet from './BooksSheet'
import OptionsSheet from './OptionsSheet'

const lastBookKey = (uid) => `cashbook:last-book:${uid}`
const showError = (e) => toast(friendlyError(e), 'error')

export default function Cashbook({ user }) {
  const uid = user.uid
  const [books, setBooks] = useState(null)
  const [bookId, setBookId] = useState(() => localStorage.getItem(lastBookKey(uid)))
  const [entries, setEntries] = useState(null)
  const [sheet, setSheet] = useState(null) // { kind: 'entry', type, entry } | { kind: 'books' } | { kind: 'options' } | { kind: 'newBook' }
  const [searching, setSearching] = useState(false)
  const [q, setQ] = useState('')
  const listRef = useRef(null)

  useEffect(() => watchBooks(uid, setBooks, showError), [uid])

  // Pick a valid book: the last one used, else the first one.
  const book = books?.find((b) => b.id === bookId) || books?.[0] || null
  useEffect(() => { if (book) localStorage.setItem(lastBookKey(uid), book.id) }, [uid, book])

  useEffect(() => {
    if (!book) { setEntries(null); return }
    setEntries(null)
    return watchEntries(uid, book.id, setEntries, showError)
  }, [uid, book?.id])

  const rows = useMemo(() => withBalance(entries || []), [entries])
  const sum = useMemo(() => totals(rows), [rows])
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return rows
    return rows.filter((r) => (r.remark || '').toLowerCase().includes(s) || String(r.amount).includes(s))
  }, [rows, q])
  const groups = useMemo(() => groupByDate(shown), [shown])

  // Like a paper cashbook: newest entries at the bottom, so scroll there.
  useLayoutEffect(() => {
    const el = listRef.current
    if (el && !q) el.scrollTop = el.scrollHeight
  }, [groups.length, rows.length, book?.id, q])

  const openEntry = (type, entry) => setSheet({ kind: 'entry', type, entry })

  const onSaveEntry = (data, id) => {
    saveEntry(uid, book.id, data, id).catch(showError)
    toast(id ? 'Entry updated' : data.type === 'in' ? 'Cash in added' : 'Cash out added')
    setSheet(null)
  }
  const onDeleteEntry = (id) => {
    deleteEntry(uid, book.id, id).catch(showError)
    toast('Entry deleted')
    setSheet(null)
  }
  const onNewBook = (name) => {
    const { id, done } = createBook(uid, name)
    done.catch(showError)
    setBookId(id)
    setSheet(null)
  }

  if (books === null) return <div className="grid min-h-dvh place-items-center text-muted">Loading your books…</div>

  if (!book) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-8 text-center">
        <div className="grid size-20 place-items-center rounded-3xl bg-brand text-white"><BookOpen size={36} /></div>
        <h1 className="text-2xl font-bold">Create your first cash book</h1>
        <p className="text-muted">Make one book for each thing you track, like "Ravi 2026", "Mango" or "Solar".</p>
        <button onClick={() => setSheet({ kind: 'newBook' })} className="press mt-2 rounded-xl bg-brand px-6 py-3.5 font-semibold text-white">+ New Cash Book</button>
        <p className="mt-6 text-sm text-muted">Signed in as {user.email}</p>
        {sheet?.kind === 'newBook' && <NameDialog title="New cash book" saveLabel="Create" onSave={onNewBook} onClose={() => setSheet(null)} />}
      </div>
    )
  }

  return (
    <div className="flex h-dvh flex-col">
      {/* Header */}
      <header className="safe-top bg-brand text-white">
        {searching ? (
          <div className="flex h-14 items-center gap-2 px-3">
            <Search size={20} className="shrink-0 opacity-80" />
            <input
              autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search remark or amount"
              className="min-w-0 flex-1 bg-transparent text-lg text-white placeholder-white/60 outline-none"
            />
            <button onClick={() => { setSearching(false); setQ('') }} className="press grid size-10 place-items-center rounded-full" aria-label="Close search"><X size={22} /></button>
          </div>
        ) : (
          <div className="flex h-14 items-center gap-1 pl-4 pr-2">
            <button onClick={() => setSheet({ kind: 'books' })} className="press flex min-w-0 flex-1 items-center gap-2 text-left">
              <span className="truncate text-xl font-medium">{book.name}</span>
              <ChevronDown size={20} className="shrink-0 opacity-80" />
            </button>
            <button onClick={() => setSearching(true)} className="press grid size-10 place-items-center rounded-full" aria-label="Search"><Search size={22} /></button>
          </div>
        )}
        <div className="grid grid-cols-3 gap-px bg-white/15 text-center">
          <Stat label="Total In" value={sum.cashIn} />
          <Stat label="Total Out" value={sum.cashOut} />
          <Stat label="Balance" value={sum.balance} bold />
        </div>
      </header>

      {/* Column titles */}
      <div className="flex border-b border-black/10 bg-canvas px-3 py-2 text-[15px] text-muted">
        <span className="flex-1">Remark</span>
        <span className="w-24 text-right">In / Out</span>
        <span className="w-28 text-right">Balance</span>
      </div>

      {/* Entries */}
      <main ref={listRef} className="flex-1 overflow-y-auto pb-3">
        {entries === null ? (
          <p className="p-8 text-center text-muted">Loading…</p>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-muted">
            <p className="mb-1 text-lg text-ink">No entries yet</p>
            <p>Tap <b className="text-in">Cash In</b> or <b className="text-out">Cash Out</b> below to add the first one.</p>
          </div>
        ) : groups.length === 0 ? (
          <p className="p-8 text-center text-muted">Nothing matches "{q}".</p>
        ) : (
          groups.map((g) => (
            <section key={g.date}>
              <div className="flex items-center gap-2 px-3 pt-3 pb-1.5 text-[13px] text-muted">
                <span className="h-px flex-1 bg-black/15" />{shortDate(g.date)}<span className="h-px flex-1 bg-black/15" />
              </div>
              <div className="space-y-1.5 px-1.5">
                {g.rows.map((r) => (
                  <button
                    key={r.id} onClick={() => openEntry(r.type, r)}
                    className="flex w-full items-center rounded-md bg-white px-2.5 py-3 text-left shadow-[0_1px_1px_rgb(0_0_0/0.06)] active:bg-black/[0.03]"
                  >
                    <span className="min-w-0 flex-1 whitespace-pre-wrap break-words pr-2 text-[17px] leading-snug">{r.remark || <i className="text-muted">No remark</i>}</span>
                    <span className={`num w-24 shrink-0 text-right text-[17px] ${r.type === 'in' ? 'text-in' : 'text-out'}`}>{money(r.amount)}</span>
                    <span className={`num w-28 shrink-0 text-right text-[17px] ${r.balance < 0 ? 'text-out' : ''}`}>{money(r.balance)}</span>
                  </button>
                ))}
              </div>
            </section>
          ))
        )}
      </main>

      {/* Bottom buttons */}
      <footer className="safe-bottom grid grid-cols-3 gap-2 border-t border-black/5 bg-canvas px-2 pt-2">
        <button onClick={() => openEntry('in')} className="press rounded-xl bg-in py-3.5 font-semibold text-white">Cash In</button>
        <button onClick={() => openEntry('out')} className="press rounded-xl bg-out py-3.5 font-semibold text-white">Cash Out</button>
        <button onClick={() => setSheet({ kind: 'options' })} className="press rounded-xl bg-opt py-3.5 font-semibold text-white">Options</button>
      </footer>

      {sheet?.kind === 'entry' && (
        <EntrySheet type={sheet.type} entry={sheet.entry} onSave={onSaveEntry} onDelete={onDeleteEntry} onClose={() => setSheet(null)} />
      )}
      {sheet?.kind === 'books' && (
        <BooksSheet uid={uid} books={books} currentId={book.id} onPick={(id) => { setBookId(id); setSheet(null) }} onNew={() => setSheet({ kind: 'newBook' })} onClose={() => setSheet(null)} />
      )}
      {sheet?.kind === 'newBook' && <NameDialog title="New cash book" saveLabel="Create" onSave={onNewBook} onClose={() => setSheet(null)} />}
      {sheet?.kind === 'options' && <OptionsSheet user={user} book={book} rows={rows} onClose={() => setSheet(null)} />}
    </div>
  )
}

function Stat({ label, value, bold }) {
  return (
    <div className="bg-brand-dark/40 px-2 py-2">
      <div className="text-[11px] uppercase tracking-wide text-white/70">{label}</div>
      <div className={`num truncate text-[15px] ${bold ? 'font-bold' : ''}`}>₹{money(value)}</div>
    </div>
  )
}
