'use client'
import { useState } from 'react'
import { sbBrowser } from '@/lib/supabase/client'

export default function Login() {
  const [email, setEmail] = useState('')
  const [estado, setEstado] = useState<'' | 'enviando' | 'enviado' | 'error'>('')

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setEstado('enviando')
    const next = new URLSearchParams(window.location.search).get('next') ?? '/panel'
    const { error } = await sbBrowser().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    })
    setEstado(error ? 'error' : 'enviado')
  }

  return (
    <main style={{ maxWidth: 420 }}>
      <h1>Entrar</h1>
      {estado === 'enviado' ? (
        <p className="card">Te mandamos un link a <b>{email}</b>. Abrilo desde este mismo dispositivo para entrar.</p>
      ) : (
        <form onSubmit={enviar} className="card">
          <label>Tu mail</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <button disabled={estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : 'Mandame el link'}</button>
          {estado === 'error' && <p className="mal">No se pudo enviar. Probá de nuevo.</p>}
        </form>
      )}
    </main>
  )
}
