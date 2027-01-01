import { longDate, today } from './util'

// Excel opens CSV files directly; the BOM makes it read Gujarati text correctly.
export function downloadCsv(bookName, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const lines = [['Date', 'Remark', 'Cash In', 'Cash Out', 'Balance'].map(esc).join(',')]
  for (const r of rows) {
    lines.push([longDate(r.date), r.remark, r.type === 'in' ? r.amount : '', r.type === 'out' ? r.amount : '', r.balance].map(esc).join(','))
  }
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${safeName(bookName)} ${today()}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}

export const safeName = (s) => s.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'Cashbook'
