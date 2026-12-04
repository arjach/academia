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
      <h1>Entrá o creá tu cuenta</h1>
      {estado === 'enviado' ? (
        <div className="card" role="status">
          <p>Te mandamos un link a <b>{email}</b>. Abrilo desde este mismo celular o compu y entrás directo.</p>
          <p className="nota">Si no lo ves en un par de minutos, fijate en spam o promociones. ¿Pusiste mal el mail? <button type="button" className="enlace" onClick={() => setEstado('')}>Probá de nuevo</button>.</p>
        </div>
      ) : (
        <form onSubmit={enviar} className="card">
          <p>No hace falta contraseña: escribí tu mail y te mandamos un link para entrar. Si es la primera vez, la cuenta se crea sola.</p>
          <label>Tu mail</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <button disabled={estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : 'Mandame el link'}</button>
          {estado === 'error' && <p className="mal" role="alert">No se pudo enviar. Probá de nuevo en un minuto.</p>}
        </form>
      )}
    </main>
  )
}
