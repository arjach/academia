import { UNIDADES } from './unidades'

// Unidades que el usuario puede abrir: las compradas, todas si es staff, y el resumen libre.
export async function unidadesConAcceso(s: any, userId: string, rol?: string): Promise<string[]> {
  if (rol === 'profe' || rol === 'admin') return Object.keys(UNIDADES)
  const { data } = await s.from('accesos').select('unidad').eq('user_id', userId)
  return [...new Set<string>(['RES', ...(data ?? []).map((a: { unidad: string }) => a.unidad)])]
}
