import Link from 'next/link'
import { redirect } from 'next/navigation'
import { usuario } from '@/lib/supabase/server'
import { fechaHora } from '@/lib/fecha'
import NuevaConsulta from '@/components/NuevaConsulta'

export default async function Consultas() {
  const { s, user } = await usuario()
  if (!user) redirect('/login?next=/consultas')
  const [{ data: disp }, { data: lista }] = await Promise.all([
    s.rpc('consultas_disponibles', { uid: user.id }),
    s.from('consultas').select('*, profe:profiles!consultas_profe_id_fkey(nombre, foto_url)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(30),
  ])
  const disponibles = Number(disp ?? 0)
  const items = await Promise.all((lista ?? []).map(async (c: any) => ({
    ...c,
    fotoUrl: c.foto_path ? (await s.storage.from('entregas').createSignedUrl(c.foto_path, 3600)).data?.signedUrl : null,
    audioUrl: c.audio_path ? (await s.storage.from('audios').createSignedUrl(c.audio_path, 3600)).data?.signedUrl : null,
  })))

  return (
    <main style={{ maxWidth: 720 }}>
      <p><Link href="/panel">Volver a mi panel</Link></p>
      <h1>Consultas con foto</h1>
      <p className="lead">¿Te trabaste con un ejercicio? Mandá una foto y una profe te responde por escrito o por audio en menos de 24 horas.</p>
      <p className="card">
        {disponibles > 0
          ? <>Te {disponibles === 1 ? 'queda' : 'quedan'} <b>{disponibles} {disponibles === 1 ? 'consulta' : 'consultas'}</b>{(lista ?? []).length === 0 ? ' (la primera es de regalo)' : ''}.</>
          : <>No te quedan consultas. <Link href="/tienda">Conseguí un pack de 5</Link> o pasate al programa completo, que incluye 10 por semana.</>}
      </p>
      <NuevaConsulta disponibles={disponibles} />

      {items.length > 0 && <h2>Tus consultas</h2>}
      {items.map((c) => (
        <article key={c.id} className="card consulta">
          <p className="nota">{fechaHora(c.created_at)}{c.unidad && <> · <span className="chip">{c.unidad}</span></>}</p>
          {c.fotoUrl && <a href={c.fotoUrl} target="_blank"><img src={c.fotoUrl} alt="Foto de tu consulta" className="consulta-img" /></a>}
          <p>{c.texto}</p>
          {c.estado === 'respondida' ? (
            <div className="consulta-respuesta">
              <p><b>{c.profe?.nombre ?? 'Tu profe'}</b> respondió:</p>
              {c.audioUrl && <audio controls src={c.audioUrl} preload="none" />}
              {c.respuesta && <p style={{ whiteSpace: 'pre-wrap' }}>{c.respuesta}</p>}
            </div>
          ) : <p><span className="chip fuerte">Esperando respuesta</span></p>}
        </article>
      ))}
    </main>
  )
}
