import { useState } from 'react'
import {
  GoogleAuthProvider, createUserWithEmailAndPassword, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup,
} from 'firebase/auth'
import { auth } from './firebase'
import { friendlyError } from './util'
import { toast } from './toast'

export default function Login() {
  const [mode, setMode] = useState('signin') // signin | signup
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const run = async (fn) => {
    setError(''); setBusy(true)
    try { await fn() } catch (e) { setError(friendlyError(e)) } finally { setBusy(false) }
  }

  const submit = (e) => {
    e.preventDefault()
    run(() => mode === 'signin'
      ? signInWithEmailAndPassword(auth, email.trim(), password)
      : createUserWithEmailAndPassword(auth, email.trim(), password))
  }

  const google = () => run(() => signInWithPopup(auth, new GoogleAuthProvider()))

  const forgot = () => {
    if (!email.trim()) { setError('Type your email first, then tap "Forgot password".'); return }
    run(async () => { await sendPasswordResetEmail(auth, email.trim()); toast('Password reset email sent. Check your inbox.') })
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="safe-top bg-brand px-6 pt-14 pb-10 text-white">
        <img src="/icon.svg" alt="" className="mb-4 size-14 rounded-2xl" />
        <h1 className="text-3xl font-bold">Cashbook</h1>
        <p className="mt-1 text-white/80">Keep track of every rupee in and out.</p>
      </div>

      <div className="-mt-5 flex-1 rounded-t-3xl bg-canvas px-6 pt-7">
        <button
          onClick={google} disabled={busy}
          className="press mb-5 flex w-full items-center justify-center gap-3 rounded-xl border border-black/10 bg-white py-3.5 font-semibold shadow-sm disabled:opacity-60"
        >
          <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
          Continue with Google
        </button>

        <div className="mb-5 flex items-center gap-3 text-sm text-muted"><span className="h-px flex-1 bg-black/10" />or with email<span className="h-px flex-1 bg-black/10" /></div>

        <form onSubmit={submit} className="space-y-3">
          <input
            type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="Email" className="w-full rounded-xl border border-black/10 bg-white px-4 py-3.5 text-base outline-none focus:border-brand"
          />
          <input
            type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            placeholder={mode === 'signin' ? 'Password' : 'Choose a password (6+ characters)'}
            className="w-full rounded-xl border border-black/10 bg-white px-4 py-3.5 text-base outline-none focus:border-brand"
          />
          {error && <p className="rounded-lg bg-out/10 px-3 py-2 text-sm text-out">{error}</p>}
          <button disabled={busy} className="press w-full rounded-xl bg-brand py-3.5 font-semibold text-white disabled:opacity-60">
            {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between text-sm">
          <button onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError('') }} className="font-semibold text-brand">
            {mode === 'signin' ? 'New here? Create account' : 'Have an account? Sign in'}
          </button>
          {mode === 'signin' && <button onClick={forgot} className="text-muted">Forgot password?</button>}
        </div>
      </div>
    </div>
  )
}
