// Publicación en Instagram. Acepta los dos tipos de token de Meta:
// - Instagram Login (empieza con "IG"): va a graph.instagram.com y se renueva solo.
// - Facebook Login / token de usuario del sistema (empieza con "EAA"): va a graph.facebook.com y no vence.
// Variables: IG_ACCESS_TOKEN y, opcional, IG_USER_ID (ID de la cuenta de Instagram) e IG_API_VERSION.
// Solo se publica lo que un admin aprobó en /admin/redes.
import { sbAdmin } from '@/lib/supabase/server'

const VERSION = () => process.env.IG_API_VERSION ?? 'v24.0'
const esFacebook = () => (process.env.IG_ACCESS_TOKEN ?? '').startsWith('EAA')
const BASE = () => (esFacebook() ? 'https://graph.facebook.com' : 'https://graph.instagram.com')

export type Publicacion = {
  id: string
  tipo: 'reel' | 'carrusel'
  titulo: string
  fecha: string
  caption: string
  primer_comentario: string | null
  medios: string[]
  portada: string | null
  estado: 'borrador' | 'aprobada' | 'publicando' | 'publicada' | 'error'
  contenedor_id: string | null
  ig_media_id: string | null
  permalink: string | null
  error: string | null
}

async function ajuste(clave: string) {
  const { data } = await sbAdmin().from('ajustes_privados').select('valor, updated_at').eq('clave', clave).maybeSingle()
  return data as { valor: string; updated_at: string } | null
}

async function guardarAjuste(clave: string, valor: string) {
  await sbAdmin().from('ajustes_privados').upsert({ clave, valor, updated_at: new Date().toISOString() })
}

// El token renovado queda guardado en la base; si no hay, se usa el de Vercel.
async function token() {
  const t = esFacebook() ? process.env.IG_ACCESS_TOKEN : (await ajuste('ig_token'))?.valor ?? process.env.IG_ACCESS_TOKEN
  if (!t) throw new Error('Falta IG_ACCESS_TOKEN en Vercel')
  return t
}

export const instagramConfigurado = () => Boolean(process.env.IG_ACCESS_TOKEN)

async function ig(ruta: string, opciones: { metodo?: 'GET' | 'POST'; params?: Record<string, string> } = {}) {
  const t = await token()
  const metodo = opciones.metodo ?? 'GET'
  const url = new URL(`${BASE()}/${VERSION()}/${ruta}`)
  let body: URLSearchParams | undefined
  if (metodo === 'GET') for (const [k, v] of Object.entries(opciones.params ?? {})) url.searchParams.set(k, v)
  else body = new URLSearchParams(opciones.params ?? {})
  const r = await fetch(url, { method: metodo, body, headers: { Authorization: `Bearer ${t}` }, cache: 'no-store' })
  const j = await r.json().catch(() => ({}))
  if (!r.ok || j.error) throw new Error(j.error?.error_user_msg ?? j.error?.message ?? `Instagram respondió ${r.status}`)
  return j
}

// Cuenta conectada: sirve para probar el token desde el admin.
export async function cuenta(): Promise<{ id: string; username: string }> {
  if (!esFacebook()) {
    const j = await ig('me', { params: { fields: 'user_id,username' } })
    return { id: process.env.IG_USER_ID ?? j.user_id ?? j.id, username: j.username }
  }
  // Con token de Facebook: el ID sale de IG_USER_ID o de la página vinculada a la cuenta de Instagram.
  let id = process.env.IG_USER_ID
  if (!id) {
    const intentos = [
      () => ig('me/accounts', { params: { fields: 'instagram_business_account' } }).then((j) => j.data?.find((p: any) => p.instagram_business_account)?.instagram_business_account?.id),
      () => ig('me', { params: { fields: 'instagram_business_account' } }).then((j) => j.instagram_business_account?.id),
    ]
    for (const intento of intentos) {
      id = await intento().catch(() => undefined)
      if (id) break
    }
  }
  if (!id) throw new Error('No encontré la cuenta de Instagram con este token. Cargá IG_USER_ID en Vercel con el ID numérico de la cuenta (lo muestra Meta al lado de la cuenta, empieza con 178).')
  const j = await ig(id, { params: { fields: 'username' } })
  return { id, username: j.username }
}

// Los tokens de larga duración vencen a los 60 días: se renuevan cada 20.
export async function renovarToken() {
  if (!instagramConfigurado() || esFacebook()) return false
  const ultimo = await ajuste('ig_token')
  if (ultimo && Date.now() - new Date(ultimo.updated_at).getTime() < 20 * 86400000) return false
  const r = await fetch(`${BASE()}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(await token())}`, { cache: 'no-store' })
  const j = await r.json().catch(() => ({}))
  if (!j.access_token) return false
  await guardarAjuste('ig_token', j.access_token)
  return true
}

const absoluta = (ruta: string) => (ruta.startsWith('http') ? ruta : `${process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.academiaparabola.com.ar'}${ruta}`)

async function actualizar(id: string, cambios: Partial<Publicacion> & { publicada_at?: string }) {
  await sbAdmin().from('publicaciones_ig').update(cambios).eq('id', id)
}

async function crearContenedor(p: Publicacion, igId: string) {
  if (p.tipo === 'reel') {
    const j = await ig(`${igId}/media`, { metodo: 'POST', params: { media_type: 'REELS', video_url: absoluta(p.medios[0]), caption: p.caption, share_to_feed: 'true', ...(p.portada ? { cover_url: absoluta(p.portada) } : {}) } })
    return j.id as string
  }
  const hijos: string[] = []
  for (const m of p.medios) {
    const j = await ig(`${igId}/media`, { metodo: 'POST', params: { image_url: absoluta(m), is_carousel_item: 'true' } })
    hijos.push(j.id)
  }
  const j = await ig(`${igId}/media`, { metodo: 'POST', params: { media_type: 'CAROUSEL', children: hijos.join(','), caption: p.caption } })
  return j.id as string
}

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms))

// Publica una publicación aprobada. Si Instagram tarda en procesar el video, queda "publicando" y sigue en la próxima pasada.
export async function publicar(p: Publicacion, limiteMs = 200000): Promise<Publicacion['estado']> {
  if (p.estado !== 'aprobada' && p.estado !== 'publicando') throw new Error('Solo se publican publicaciones aprobadas')
  const fin = Date.now() + limiteMs
  try {
    const { id: igId } = await cuenta()
    let contenedor = p.contenedor_id
    if (!contenedor) {
      contenedor = await crearContenedor(p, igId)
      await actualizar(p.id, { contenedor_id: contenedor, estado: 'publicando', error: null })
    }
    while (true) {
      const st = await ig(contenedor, { params: { fields: 'status_code,status' } })
      if (st.status_code === 'FINISHED') break
      if (st.status_code === 'ERROR' || st.status_code === 'EXPIRED') {
        await actualizar(p.id, { estado: 'error', contenedor_id: null, error: `Instagram no pudo procesar el archivo: ${st.status ?? st.status_code}` })
        return 'error'
      }
      if (Date.now() > fin) return 'publicando'
      await espera(5000)
    }
    const pub = await ig(`${igId}/media_publish`, { metodo: 'POST', params: { creation_id: contenedor } })
    const media = await ig(pub.id, { params: { fields: 'permalink' } }).catch(() => ({ permalink: null }))
    await actualizar(p.id, { estado: 'publicada', ig_media_id: pub.id, permalink: media.permalink, publicada_at: new Date().toISOString(), error: null })
    if (p.primer_comentario) {
      await ig(`${pub.id}/comments`, { metodo: 'POST', params: { message: p.primer_comentario } }).catch((e) =>
        actualizar(p.id, { error: `Publicada, pero no se pudo dejar el primer comentario: ${e.message}` }),
      )
    }
    return 'publicada'
  } catch (e) {
    await actualizar(p.id, { estado: 'error', error: (e as Error).message })
    return 'error'
  }
}

// Lo llama el cron: publica las aprobadas cuya fecha ya llegó (con media hora de margen).
export async function publicarPendientes() {
  if (!instagramConfigurado()) return { omitido: 'sin token' }
  const limite = new Date(Date.now() + 30 * 60000).toISOString()
  const { data } = await sbAdmin().from('publicaciones_ig').select('*').in('estado', ['aprobada', 'publicando']).lte('fecha', limite).order('fecha').limit(3)
  const hecho: Record<string, string> = {}
  for (const p of (data ?? []) as Publicacion[]) hecho[p.id] = await publicar(p, 80000)
  return hecho
}
