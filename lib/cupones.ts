import { sbAdmin } from './supabase/server'

export type Cupon = { codigo: string; descuento_pct: number; solo_tipo: string | null }

export const normalizar = (c: string) => c.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 30)

// Devuelve el cupón si está activo, no venció y le quedan usos.
export async function buscarCupon(codigo: string): Promise<Cupon | null> {
  const c = normalizar(codigo)
  if (!c) return null
  const { data } = await sbAdmin().from('cupones').select('*').eq('codigo', c).eq('activo', true).maybeSingle()
  if (!data) return null
  const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' })
  if (data.vence && data.vence < hoy) return null
  if (data.usos_max !== null && data.usos >= data.usos_max) return null
  return { codigo: data.codigo, descuento_pct: data.descuento_pct, solo_tipo: data.solo_tipo }
}

export const aplicaA = (c: Cupon | null, tipo: string) => !!c && (!c.solo_tipo || c.solo_tipo === tipo)
export const conDescuento = (monto: number, pct: number) => Math.max(100, Math.round((monto * (100 - pct)) / 100 / 100) * 100)
