import { sbAdmin } from '@/lib/supabase/server'
import { fechaHora, soloFecha } from '@/lib/fecha'
import { UNIDADES, pesos } from '@/lib/unidades'
import { cotizacion, aPesos } from '@/lib/precios'
import { crearClaseAbierta, guardarClaseAbierta, crearGrupo, editarGrupo, agregarVideo, borrarVideo } from '@/app/profe/acciones'

export async function ClasesAbiertasProfe() {
  const admin = sbAdmin()
  const { data: clases } = await admin.from('clases_abiertas').select('*, profiles(nombre)').order('inicio', { ascending: false }).limit(8)
  const ids = (clases ?? []).map((c) => c.id)
  const { data: ins } = ids.length ? await admin.from('inscripciones_abiertas').select('clase_id, nombre, email, whatsapp').in('clase_id', ids) : { data: [] }
  return (
    <>
      <h2 id="clase-abierta">Clase abierta gratis</h2>
      <p>Una vez por mes, una clase en vivo para cualquiera que se anote: es la mejor forma de conseguir alumnos nuevos. La página pública es /clase-gratis.</p>
      <form action={crearClaseAbierta} className="card">
        <div className="grid">
          <div><label htmlFor="ca-t">Título</label><input id="ca-t" name="titulo" required placeholder="Resolvemos el examen de ingreso de la UNS 2026" /></div>
          <div><label htmlFor="ca-d">Día</label><input id="ca-d" name="dia" type="date" required /></div>
          <div><label htmlFor="ca-h">Hora (Argentina)</label><input id="ca-h" name="hora" type="time" required /></div>
          <div><label htmlFor="ca-m">Duración (minutos)</label><input id="ca-m" name="duracion" type="number" defaultValue={60} min={20} max={180} step={10} /></div>
        </div>
        <label htmlFor="ca-desc">De qué se trata</label>
        <textarea id="ca-desc" name="descripcion" rows={2} placeholder="Vamos a resolver los 6 ejercicios del examen del año pasado y responder preguntas sobre cómo prepararse." />
        <label htmlFor="ca-l">Link de Meet o Zoom (lo ven solo los anotados)</label>
        <input id="ca-l" name="link" type="url" placeholder="https://meet.google.com/abc-defg-hij" />
        <label className="check"><input type="checkbox" name="avisar" value="si" /> Avisar por mail a los anotados al curso gratis (hasta 90)</label>
        <button>Publicar la clase</button>
      </form>
      {(clases ?? []).map((c) => {
        const anotados = (ins ?? []).filter((i) => i.clase_id === c.id)
        const pasada = new Date(c.inicio).getTime() < Date.now()
        return (
          <div key={c.id} className="card">
            <p style={{ margin: 0 }}><b>{c.titulo}</b> · {fechaHora(c.inicio)}{c.profiles?.nombre && <> · {c.profiles.nombre}</>} · <span className="chip">{anotados.length} anotados</span></p>
            <form action={guardarClaseAbierta} className="fila-form">
              <input type="hidden" name="id" value={c.id} />
              <input name="link" defaultValue={c.link ?? ''} placeholder="Link de la videollamada" />
              <input name="grabacion" defaultValue={c.grabacion ?? ''} placeholder={pasada ? 'Link de la grabación (YouTube)' : 'Grabación (después de la clase)'} />
              <button className="btn sec">Guardar</button>
            </form>
            {anotados.length > 0 && (
              <details><summary>Ver anotados</summary><ul>{anotados.map((a) => <li key={a.email}>{a.nombre ?? '—'} · {a.email}{a.whatsapp && ` · ${a.whatsapp}`}</li>)}</ul></details>
            )}
          </div>
        )
      })}
    </>
  )
}

export async function GruposProfe({ userId, esAdmin }: { userId: string; esAdmin: boolean }) {
  const admin = sbAdmin()
  let q = admin.from('grupos_estudio').select('*, profiles(nombre), productos(precio_usd, precio_ars)').order('created_at', { ascending: false })
  if (!esAdmin) q = q.eq('profe_id', userId)
  const { data: grupos } = await q
  const prods = (grupos ?? []).map((g) => g.producto_id)
  const { data: compras } = prods.length ? await admin.from('compras').select('producto_id, profiles(nombre, whatsapp)').in('producto_id', prods).eq('estado', 'aprobada') : { data: [] }
  const cot = await cotizacion()
  return (
    <>
      <h2 id="grupos">Grupos de estudio y maratón</h2>
      <p>Un grupo es de 4 a 6 alumnos con vos, dos veces por semana; la maratón es intensiva, la semana antes del examen, y suma 10 consultas con foto. Al crearlo se publica en /grupos-de-estudio y cada inscripción te llega por mail.</p>
      <form action={crearGrupo} className="card">
        <div className="grid">
          <div><label htmlFor="g-tipo">Tipo</label>
            <select id="g-tipo" name="tipo" defaultValue="grupo"><option value="grupo">Grupo de estudio (4 semanas)</option><option value="maraton">Maratón pre-examen</option></select>
          </div>
          <div><label htmlFor="g-n">Nombre</label><input id="g-n" name="nombre" required placeholder="Matemática para Ingeniería UNS" /></div>
          <div><label htmlFor="g-h">Días y horario</label><input id="g-h" name="horario" required placeholder="Martes y jueves de 18 a 19 h" /></div>
          <div><label htmlFor="g-i">Empieza</label><input id="g-i" name="inicio" type="date" /></div>
          <div><label htmlFor="g-f">Termina</label><input id="g-f" name="fin" type="date" /></div>
          <div><label htmlFor="g-c">Cupo</label><input id="g-c" name="cupo" type="number" min={1} max={60} placeholder="6 (maratón: 25)" /></div>
          <div><label htmlFor="g-p">Precio por alumno (USD)</label><input id="g-p" name="precio_usd" required inputMode="decimal" placeholder="25" /></div>
        </div>
        <label htmlFor="g-d">Qué incluye</label>
        <textarea id="g-d" name="descripcion" rows={2} placeholder="8 clases de una hora. Repasamos funciones, logaritmos y trigonometría con ejercicios de examen." />
        <label htmlFor="g-l">Link fijo de la videollamada (lo ven solo los inscriptos)</label>
        <input id="g-l" name="link" type="url" placeholder="https://meet.google.com/abc-defg-hij" />
        <button>Crear y publicar</button>
      </form>
      {(grupos ?? []).map((g) => {
        const alumnos = (compras ?? []).filter((c) => c.producto_id === g.producto_id)
        return (
          <div key={g.id} className={g.activo ? 'card' : 'card apagado'}>
            <p style={{ margin: 0 }}>
              <b>{g.nombre}</b> {g.tipo === 'maraton' && <span className="chip fuerte">Maratón</span>} · {g.horario}
              {esAdmin && g.profiles?.nombre && <> · {g.profiles.nombre}</>} · {pesos(aPesos(g.productos, cot))} · <span className="chip">{alumnos.length} de {g.cupo}</span>
              {g.inicio && <span className="nota"> · desde el {soloFecha(g.inicio + 'T12:00:00-03:00')}</span>}
            </p>
            {alumnos.length > 0 && <p className="nota">{alumnos.map((a: any) => a.profiles?.nombre ?? 'Alumno').join(', ')}</p>}
            <form action={editarGrupo} className="fila-form">
              <input type="hidden" name="id" value={g.id} />
              <input name="link" defaultValue={g.link ?? ''} placeholder="Link de la videollamada" />
              <select name="activo" defaultValue={String(g.activo)}><option value="true">Publicado</option><option value="false">Cerrado</option></select>
              <button className="btn sec">Guardar</button>
            </form>
          </div>
        )
      })}
    </>
  )
}

export async function VideosProfe({ userId }: { userId: string }) {
  const { data: videos } = await sbAdmin().from('videos_unidad').select('*').eq('profe_id', userId).order('created_at', { ascending: false })
  return (
    <>
      <h2 id="videos">Mis videos cortos</h2>
      <p>Un video de 1 a 3 minutos explicando una idea vale más que una página de texto. Subilo a YouTube (puede ser "no listado") y pegá el link: aparece en el material de la unidad, y el primero también en el temario público.</p>
      <form action={agregarVideo} className="card">
        <div className="grid">
          <div><label htmlFor="v-u">Unidad</label>
            <select id="v-u" name="unidad" required>{Object.entries(UNIDADES).filter(([u]) => /^[MF]\d$/.test(u)).map(([u, n]) => <option key={u} value={u}>{u}: {n}</option>)}</select>
          </div>
          <div><label htmlFor="v-t">Título</label><input id="v-t" name="titulo" required placeholder="Por qué −3² da −9" /></div>
          <div><label htmlFor="v-l">Link del video</label><input id="v-l" name="url" type="url" required placeholder="https://youtu.be/..." /></div>
        </div>
        <button>Agregar video</button>
      </form>
      {!!videos?.length && (
        <ul className="lista-videos">
          {videos.map((v) => (
            <li key={v.id}><span className="chip">{v.unidad}</span> <a href={v.url} target="_blank" rel="noopener">{v.titulo}</a>
              <form action={borrarVideo} style={{ display: 'inline' }}><input type="hidden" name="id" value={v.id} /><button className="enlace">Quitar</button></form>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
