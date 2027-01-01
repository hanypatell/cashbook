const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })
export const money = (n) => inr.format(n || 0)

// Dates are stored as 'YYYY-MM-DD' in local time.
export function today() {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}
export const shortDate = (iso) => { const [y, m, d] = iso.split('-'); return `${d}-${m}-${y.slice(2)}` }
export const longDate = (iso) => { const [y, m, d] = iso.split('-'); return `${d}-${m}-${y}` }

const round2 = (n) => Math.round(n * 100) / 100

// Sorts entries oldest first and adds the running balance to each one.
export function withBalance(entries) {
  const sorted = [...entries].sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 : (a.createdAt || 0) - (b.createdAt || 0))
  let balance = 0
  return sorted.map((e) => {
    balance = round2(balance + (e.type === 'in' ? e.amount : -e.amount))
    return { ...e, balance }
  })
}

export function totals(rows) {
  let cashIn = 0, cashOut = 0
  for (const r of rows) r.type === 'in' ? (cashIn += r.amount) : (cashOut += r.amount)
  return { cashIn: round2(cashIn), cashOut: round2(cashOut), balance: round2(cashIn - cashOut) }
}

export function groupByDate(rows) {
  const groups = []
  for (const r of rows) {
    const last = groups[groups.length - 1]
    if (last && last.date === r.date) last.rows.push(r)
    else groups.push({ date: r.date, rows: [r] })
  }
  return groups
}

export function friendlyError(err) {
  const code = err?.code || ''
  const map = {
    'auth/invalid-email': 'That email address does not look right.',
    'auth/invalid-credential': 'Wrong email or password.',
    'auth/wrong-password': 'Wrong email or password.',
    'auth/user-not-found': 'No account with this email. Tap "Create account".',
    'auth/email-already-in-use': 'An account with this email already exists. Sign in instead.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/too-many-requests': 'Too many tries. Wait a minute and try again.',
    'auth/network-request-failed': 'No internet. Connect and try again.',
    'auth/popup-closed-by-user': 'Google sign-in was closed.',
    'auth/cancelled-popup-request': 'Google sign-in was closed.',
    'auth/unauthorized-domain': 'Google sign-in is not allowed on this web address yet. Use email and password, or add this domain in Firebase.',
    'permission-denied': 'Not allowed. The database security rules are missing or wrong.',
  }
  return map[code] || err?.message || 'Something went wrong.'
}
