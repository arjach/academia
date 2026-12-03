'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { sbBrowser } from '@/lib/supabase/client'
import { UNIDADES } from '@/lib/unidades'
import { crearConsulta } from '@/app/consultas/acciones'

// Achica la foto del celular (suelen pesar 3–5 MB) a 1600 px de lado y JPEG.
async function achicar(archivo: File): Promise<Blob> {
  if (!archivo.type.startsWith('image/')) return archivo
  try {
    const img = await createImageBitmap(archivo)
    const k = Math.min(1, 1600 / Math.max(img.width, img.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.width * k)
    canvas.height = Math.round(img.height * k)
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
    return await new Promise((ok) => canvas.toBlob((b) => ok(b ?? archivo), 'image/jpeg', 0.82))
  } catch {
    return archivo
  }
}

export default function NuevaConsulta({ disponibles }: { disponibles: number }) {
  const router = useRouter()
  const [texto, setTexto] = useState('')
  const [unidad, setUnidad] = useState('')
  const [foto, setFoto] = useState<File | null>(null)
  const [vista, setVista] = useState<string | null>(null)
  const [estado, setEstado] = useState<'listo' | 'enviando' | 'enviada'>('listo')
  const [error, setError] = useState('')

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    if (!texto.trim() && !foto) return setError('Escribí tu duda o sacale una foto al ejercicio.')
    setEstado('enviando')
    setError('')
    const s = sbBrowser()
    const { data: { user } } = await s.auth.getUser()
    if (!user) return router.push('/login?next=/consultas')
    let ruta: string | null = null
    if (foto) {
      const blob = await achicar(foto)
      if (blob.size > 10 * 1024 * 1024) { setEstado('listo'); return setError('La foto pesa más de 10 MB.') }
      ruta = `${user.id}/consulta-${Date.now()}.${blob.type === 'image/jpeg' ? 'jpg' : foto.name.split('.').pop()}`
      const up = await s.storage.from('entregas').upload(ruta, blob, { contentType: blob.type })
      if (up.error) { setEstado('listo'); return setError('No se pudo subir la foto. Probá de nuevo.') }
    }
    const r = await crearConsulta({ unidad, texto, foto_path: ruta })
    if (r !== 'ok') {
      if (ruta) await s.storage.from('entregas').remove([ruta])
      setEstado('listo')
      return setError(r === 'sin-consultas' ? 'No te quedan consultas. Podés conseguir más en la tienda.' : 'No se pudo enviar. Probá de nuevo.')
    }
    setTexto(''); setUnidad(''); setFoto(null); setVista(null); setEstado('enviada')
    router.refresh()
  }

  if (disponibles <= 0 && estado !== 'enviada') return null
  return (
    <form onSubmit={enviar} className="card consulta-form">
      <label htmlFor="cq-foto">Foto del ejercicio</label>
      <div className="consulta-foto">
        {vista ? <img src={vista} alt="Vista previa de la foto" /> : <span>Sacale una foto a la hoja: el enunciado y hasta dónde llegaste.</span>}
        <input id="cq-foto" type="file" accept="image/*" capture="environment" onChange={(e) => {
          const f = e.target.files?.[0] ?? null
          setFoto(f); setVista(f ? URL.createObjectURL(f) : null); setEstado('listo')
        }} />
      </div>
      <label htmlFor="cq-texto">¿Dónde te trabaste?</label>
      <textarea id="cq-texto" rows={3} value={texto} onChange={(e) => { setTexto(e.target.value); setEstado('listo') }} placeholder="Llegué hasta la segunda línea y no sé cómo despejar la x." />
      <label htmlFor="cq-unidad">Unidad (si sabés cuál es)</label>
      <select id="cq-unidad" value={unidad} onChange={(e) => setUnidad(e.target.value)}>
        <option value="">No sé / otra</option>
        {Object.entries(UNIDADES).filter(([u]) => /^[MF]\d$/.test(u)).map(([u, n]) => <option key={u} value={u}>{u}: {n}</option>)}
      </select>
      <button disabled={estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : 'Enviar consulta'}</button>
      {estado === 'enviada' && <p className="ok" role="status">¡Listo! Te avisamos por mail cuando la profe responda.</p>}
      {error && <p className="mal" role="alert">{error}</p>}
    </form>
  )
}
