import { useState } from 'react'
import { createPortal } from 'react-dom'
import { signOut } from 'firebase/auth'
import { FileSpreadsheet, FileText, LogOut, Trash2 } from 'lucide-react'
import { auth } from './firebase'
import { deleteAllEntries } from './data'
import { downloadCsv, safeName } from './report'
import { friendlyError, longDate, money, today, totals } from './util'
import { toast } from './toast'
import { Confirm, Dialog, Sheet } from './ui'

export default function OptionsSheet({ user, book, rows, onClose }) {
  const [dialog, setDialog] = useState(null) // 'pdf' | 'deleteAll' | 'signout'
  const [report, setReport] = useState(null)

  const exportCsv = () => {
    if (!rows.length) { toast('This book has no entries yet.'); return }
    downloadCsv(book.name, rows)
    toast('Excel file downloaded')
  }

  const printReport = (from, to) => {
    const before = rows.filter((r) => r.date < from)
    const inRange = rows.filter((r) => r.date >= from && r.date <= to)
    const opening = before.length ? before[before.length - 1].balance : 0
    setReport({ from, to, opening, rows: inRange })
    setDialog(null)
    const title = document.title
    document.title = `${safeName(book.name)} report ${longDate(from)} to ${longDate(to)}`
    // Let React draw the report first, then open the print / "Save as PDF" screen.
    // On phones print() returns before printing ends, so clean up on "afterprint".
    window.addEventListener('afterprint', () => { document.title = title; setReport(null) }, { once: true })
    setTimeout(() => window.print(), 300)
  }

  const items = [
    { icon: FileText, label: 'PDF Report', sub: 'Print or save as PDF, for any dates', onClick: () => rows.length ? setDialog('pdf') : toast('This book has no entries yet.') },
    { icon: FileSpreadsheet, label: 'Export to Excel', sub: 'Download this book as a spreadsheet (backup)', onClick: exportCsv },
    { icon: Trash2, label: 'Delete All entries', sub: `Empty "${book.name}"`, onClick: () => setDialog('deleteAll'), danger: true },
    { icon: LogOut, label: 'Sign out', sub: user.email, onClick: () => setDialog('signout') },
  ]

  return (
    <Sheet title="Options" onClose={onClose}>
      <p className="mb-2 flex items-center gap-2 text-sm text-muted">
        <span className="inline-block size-2 rounded-full bg-in" /> Saved to the cloud automatically. Works offline too.
      </p>
      <div className="divide-y divide-black/5">
        {items.map(({ icon: Icon, label, sub, onClick, danger }) => (
          <button key={label} onClick={onClick} className="flex w-full items-center gap-4 py-4 text-left active:bg-black/5">
            <Icon size={24} className={danger ? 'text-out' : 'text-brand'} />
            <span className="min-w-0">
              <span className={`block text-[17px] ${danger ? 'text-out' : ''}`}>{label}</span>
              <span className="block truncate text-sm text-muted">{sub}</span>
            </span>
          </button>
        ))}
      </div>

      {dialog === 'pdf' && <ReportDialog firstDate={rows[0].date} onPrint={printReport} onClose={() => setDialog(null)} />}
      {dialog === 'deleteAll' && (
        <Confirm
          title={`Delete all entries in "${book.name}"?`}
          message={`All ${rows.length} entries will be deleted for good. The book itself stays. Export to Excel first if you want a copy.`}
          confirmLabel="Delete all"
          onConfirm={async () => {
            try { await deleteAllEntries(user.uid, book.id); toast('All entries deleted') } catch (e) { toast(friendlyError(e), 'error') }
            setDialog(null); onClose()
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'signout' && (
        <Confirm title="Sign out?" message="Your books stay saved in your account." confirmLabel="Sign out" danger={false}
          onConfirm={() => signOut(auth)} onClose={() => setDialog(null)} />
      )}

      {report && createPortal(<Report book={book} {...report} />, document.body)}
    </Sheet>
  )
}

function ReportDialog({ firstDate, onPrint, onClose }) {
  const [from, setFrom] = useState(firstDate)
  const [to, setTo] = useState(today())
  const month = () => { const t = today(); setFrom(t.slice(0, 8) + '01'); setTo(t) }
  return (
    <Dialog title="PDF Report" onClose={onClose}>
      <div className="mb-3 flex gap-2 text-sm">
        <button onClick={() => { setFrom(firstDate); setTo(today()) }} className="rounded-full bg-black/5 px-3 py-1.5">All entries</button>
        <button onClick={month} className="rounded-full bg-black/5 px-3 py-1.5">This month</button>
      </div>
      <div className="mb-2 grid grid-cols-2 gap-2">
        <label className="text-sm text-muted">From<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 w-full rounded-lg border border-black/15 px-2 py-2 text-ink" /></label>
        <label className="text-sm text-muted">To<input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1 w-full rounded-lg border border-black/15 px-2 py-2 text-ink" /></label>
      </div>
      <p className="mb-4 text-xs text-muted">On the next screen, choose "Save as PDF" to keep it, or pick a printer.</p>
      <div className="flex justify-end gap-2">
        <button onClick={onClose} className="rounded-xl px-4 py-2.5 font-medium text-ink/70">Cancel</button>
        <button disabled={!from || !to || from > to} onClick={() => onPrint(from, to)} className="press rounded-xl bg-brand px-4 py-2.5 font-semibold text-white disabled:opacity-50">Make PDF</button>
      </div>
    </Dialog>
  )
}

function Report({ book, from, to, opening, rows }) {
  const t = totals(rows)
  return (
    <div className="print-only report">
      <h1>{book.name}</h1>
      <div className="sub">Cash book report · {longDate(from)} to {longDate(to)} · made on {longDate(today())}</div>
      <div className="sum">
        <div>Opening balance<b>₹{money(opening)}</b></div>
        <div className="in">Total in<b>₹{money(t.cashIn)}</b></div>
        <div className="out">Total out<b>₹{money(t.cashOut)}</b></div>
        <div>Closing balance<b>₹{money(opening + t.balance)}</b></div>
      </div>
      <table>
        <thead><tr><th>Date</th><th>Remark</th><th className="r">Cash In</th><th className="r">Cash Out</th><th className="r">Balance</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td style={{ whiteSpace: 'nowrap' }}>{longDate(r.date)}</td>
              <td>{r.remark}</td>
              <td className="r in">{r.type === 'in' ? money(r.amount) : ''}</td>
              <td className="r out">{r.type === 'out' ? money(r.amount) : ''}</td>
              <td className="r">{money(r.balance)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot><tr><td colSpan={2}>Total ({rows.length} entries)</td><td className="r in">{money(t.cashIn)}</td><td className="r out">{money(t.cashOut)}</td><td className="r">{money(opening + t.balance)}</td></tr></tfoot>
      </table>
    </div>
  )
}
