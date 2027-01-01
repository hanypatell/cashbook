import { useEffect, useState } from 'react'

let listener = null
export const toast = (text, kind = 'info') => listener?.({ text, kind, key: Date.now() })

export function Toaster() {
  const [msg, setMsg] = useState(null)
  useEffect(() => { listener = setMsg; return () => { listener = null } }, [])
  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(null), msg.kind === 'error' ? 5000 : 2200)
    return () => clearTimeout(t)
  }, [msg])
  if (!msg) return null
  return (
    <div key={msg.key} className={`toast ${msg.kind === 'error' ? 'bg-out' : 'bg-ink'}`} onClick={() => setMsg(null)}>
      {msg.text}
    </div>
  )
}
