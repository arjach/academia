'use client'
import { useState } from 'react'
import { sbBrowser } from '@/lib/supabase/client'

// Sube la foto de perfil de la profe al bucket público "fotos" y deja la URL en un input oculto.
export default function SubirFoto({ userId, actual }: { userId: string; actual: string | null }) {
  const [url, setUrl] = useState(actual ?? '')
  const [estado, setEstado] = useState('')

  async function subir(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    if (f.size > 4 * 1024 * 1024) return setEstado('La foto pesa más de 4 MB.')
    setEstado('Subiendo…')
    const s = sbBrowser()
    const ruta = `${userId}/perfil-${Date.now()}.${f.name.split('.').pop() || 'jpg'}`
    const { error } = await s.storage.from('fotos').upload(ruta, f, { upsert: true })
    if (error) return setEstado('No se pudo subir la foto.')
    setUrl(s.storage.from('fotos').getPublicUrl(ruta).data.publicUrl)
    setEstado('Lista. Tocá Guardar para usarla.')
  }

  return (
    <div style={{ display: 'flex', gap: 14, alignItems: 'center', margin: '6px 0 14px' }}>
      <input type="hidden" name="foto_url" value={url} />
      {url ? <img src={url} alt="" className="avatar grande" /> : <span className="avatar grande vacio" aria-hidden="true" />}
      <div style={{ flex: 1 }}>
        <input type="file" accept="image/*" onChange={subir} style={{ margin: 0 }} aria-label="Foto de perfil" />
        {estado && <p className="nota" style={{ margin: '4px 0 0' }}>{estado}</p>}
      </div>
    </div>
  )
}
