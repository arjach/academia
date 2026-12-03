'use client'
import { useRef, useState } from 'react'
import { sbBrowser } from '@/lib/supabase/client'

// Graba una devolución por audio y la sube a Storage. Deja la ruta en un input oculto del formulario.
export default function GrabadorAudio({ alumnoId, entregaId }: { alumnoId: string; entregaId: string }) {
  const [estado, setEstado] = useState<'listo' | 'grabando' | 'subiendo' | 'hecho' | 'error'>('listo')
  const [segundos, setSegundos] = useState(0)
  const [url, setUrl] = useState<string | null>(null)
  const [ruta, setRuta] = useState('')
  const rec = useRef<MediaRecorder | null>(null)
  const reloj = useRef<ReturnType<typeof setInterval> | null>(null)

  async function empezar() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const tipo = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4'
      const r = new MediaRecorder(stream, { mimeType: tipo })
      const partes: Blob[] = []
      r.ondataavailable = (e) => partes.push(e.data)
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        const blob = new Blob(partes, { type: tipo })
        setUrl(URL.createObjectURL(blob))
        setEstado('subiendo')
        const destino = `${alumnoId}/${entregaId}-${Date.now()}.${tipo === 'audio/webm' ? 'webm' : 'm4a'}`
        const { error } = await sbBrowser().storage.from('audios').upload(destino, blob, { contentType: tipo })
        if (error) return setEstado('error')
        setRuta(destino)
        setEstado('hecho')
      }
      rec.current = r
      r.start()
      setSegundos(0)
      setEstado('grabando')
      reloj.current = setInterval(() => setSegundos((s) => s + 1), 1000)
    } catch {
      setEstado('error')
    }
  }

  function terminar() {
    if (reloj.current) clearInterval(reloj.current)
    rec.current?.stop()
  }

  return (
    <div className="grabador">
      <input type="hidden" name="audio_path" value={ruta} />
      {estado === 'grabando' ? (
        <button type="button" className="btn grabando" onClick={terminar}>Terminar ({Math.floor(segundos / 60)}:{String(segundos % 60).padStart(2, '0')})</button>
      ) : (
        <button type="button" className="btn sec" onClick={empezar} disabled={estado === 'subiendo'}>
          {estado === 'hecho' ? 'Grabar de nuevo' : 'Grabar devolución por audio'}
        </button>
      )}
      {estado === 'subiendo' && <span className="nota">Subiendo el audio…</span>}
      {estado === 'error' && <span className="mal">No se pudo grabar. Revisá el permiso del micrófono.</span>}
      {url && estado !== 'grabando' && <audio controls src={url} />}
    </div>
  )
}
