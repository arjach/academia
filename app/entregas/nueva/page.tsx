'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { sbBrowser } from '@/lib/supabase/client'
import { UNIDADES } from '@/lib/unidades'

export default function NuevaEntrega() {
  const router = useRouter()
  const [titulo, setTitulo] = useState('')
  const [unidad, setUnidad] = useState('')
  const [archivo, setArchivo] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [subiendo, setSubiendo] = useState(false)

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    if (!archivo) return
    if (archivo.size > 15 * 1024 * 1024) return setError('El archivo pesa más de 15 MB.')
    setSubiendo(true)
    setError('')
    const s = sbBrowser()
    const { data: { user } } = await s.auth.getUser()
    if (!user) return router.push('/login')
    const ruta = `${user.id}/${Date.now()}-${archivo.name.replace(/[^\w.-]/g, '_')}`
    const up = await s.storage.from('entregas').upload(ruta, archivo)
    if (up.error) { setSubiendo(false); return setError('No se pudo subir el archivo.') }
    const ins = await s.from('entregas').insert({ titulo, unidad: unidad || null, archivo_path: ruta })
    if (ins.error) {
      await s.storage.from('entregas').remove([ruta])
      setSubiendo(false)
      return setError('No tenés correcciones disponibles. Conseguí una en la tienda.')
    }
    router.push('/panel')
    router.refresh()
  }

  return (
    <main style={{ maxWidth: 560 }}>
      <h1>Subir una entrega</h1>
      <form onSubmit={enviar} className="card">
        <label>Qué es</label>
        <input required placeholder="Trabajo práctico 1 de matemática" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
        <label>Qué entregás</label>
        <select value={unidad} onChange={(e) => setUnidad(e.target.value)}>
          <option value="">Otra cosa</option>
          <optgroup label="Trabajos prácticos">
            <option value="SIM-M1">Trabajo práctico 1 de matemática</option>
            <option value="SIM-M2">Trabajo práctico 2 de matemática</option>
            <option value="SIM-F">Trabajo práctico de física</option>
          </optgroup>
          <optgroup label="Ejercicios de una unidad">
            {Object.entries(UNIDADES).filter(([u]) => /^[MF]\d$/.test(u)).map(([u, n]) => <option key={u} value={u}>{u}: {n}</option>)}
          </optgroup>
        </select>
        <label>Archivo (foto o PDF, hasta 15 MB)</label>
        <input type="file" required accept="image/*,application/pdf" onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} />
        <button disabled={subiendo}>{subiendo ? 'Subiendo…' : 'Enviar a corregir'}</button>
        {error && <p className="mal">{error}</p>}
      </form>
    </main>
  )
}
