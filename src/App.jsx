import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase'
import Login from './Login'
import Cashbook from './Cashbook'
import { Toaster } from './toast'

export default function App() {
  const [user, setUser] = useState(undefined) // undefined = still checking
  useEffect(() => onAuthStateChanged(auth, setUser), [])

  return (
    <>
      {user === undefined ? (
        <div className="grid min-h-dvh place-items-center text-muted">Loading…</div>
      ) : user ? (
        <Cashbook key={user.uid} user={user} />
      ) : (
        <Login />
      )}
      <Toaster />
    </>
  )
}
