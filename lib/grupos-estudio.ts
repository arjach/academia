import { sbAdmin } from './supabase/server'
import { cotizacion, aPesos } from './precios'

export type GrupoEstudio = {
  id: string; tipo: 'grupo' | 'maraton'; nombre: string; descripcion: string | null; horario: string
  inicio: string | null; fin: string | null; cupo: number; link: string | null; producto_id: string; activo: boolean
  profe: { nombre: string | null; foto_url: string | null } | null
  precio: number; inscriptos: number
}

async function inscriptosPorProducto(ids: string[]) {
  if (!ids.length) return {} as Record<string, number>
  const { data } = await sbAdmin().from('compras').select('producto_id').in('producto_id', ids).eq('estado', 'aprobada')
  const n: Record<string, number> = {}
  for (const c of data ?? []) n[c.producto_id] = (n[c.producto_id] ?? 0) + 1
  return n
}

export async function gruposActivos(): Promise<GrupoEstudio[]> {
  const admin = sbAdmin()
  const { data } = await admin.from('grupos_estudio').select('*, profe:profiles(nombre, foto_url), producto:productos(precio_ars, precio_usd)').eq('activo', true).order('inicio', { ascending: true, nullsFirst: false })
  const lista = data ?? []
  const [n, cot] = await Promise.all([inscriptosPorProducto(lista.map((g) => g.producto_id)), cotizacion()])
  return lista.map((g: any) => ({ ...g, precio: aPesos(g.producto, cot), inscriptos: n[g.producto_id] ?? 0 }))
}

export async function hayCupo(productoId: string) {
  const { data: g } = await sbAdmin().from('grupos_estudio').select('cupo, activo').eq('producto_id', productoId).maybeSingle()
  if (!g) return true
  if (!g.activo) return false
  return ((await inscriptosPorProducto([productoId]))[productoId] ?? 0) < g.cupo
}

// Grupos y maratones donde el alumno tiene la compra aprobada (con el link de la clase).
export async function misGrupos(userId: string) {
  const admin = sbAdmin()
  const { data: compras } = await admin.from('compras').select('producto_id, productos!inner(tipo)').eq('user_id', userId).eq('estado', 'aprobada').in('productos.tipo', ['grupo', 'maraton'])
  const ids = (compras ?? []).map((c) => c.producto_id)
  if (!ids.length) return []
  const { data } = await admin.from('grupos_estudio').select('id, tipo, nombre, horario, inicio, fin, link, profe:profiles(nombre, whatsapp)').in('producto_id', ids)
  return (data ?? []) as any[]
}
