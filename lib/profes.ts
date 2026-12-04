import { sbAdmin } from './supabase/server'

export type ProfePublica = { id: string; nombre: string; foto_url: string | null; bio: string | null; materia: string | null }

export const MATERIAS: Record<string, string> = { matematica: 'Matemática', fisica: 'Física', ambas: 'Matemática y física' }

// Profes con nombre cargado (se muestran en el inicio y en cada unidad).
export async function profesPublicas(): Promise<ProfePublica[]> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return []
  const { data } = await sbAdmin().from('profiles').select('id, nombre, foto_url, bio, materia').in('rol', ['profe', 'admin']).not('nombre', 'is', null)
  return (data ?? []).filter((p) => p.nombre && (p.foto_url || p.bio)) as ProfePublica[]
}

export const profesDeUnidad = (profes: ProfePublica[], unidad: string) => {
  const m = unidad.startsWith('F') ? 'fisica' : unidad.startsWith('M') ? 'matematica' : null
  return m ? profes.filter((p) => p.materia === m || p.materia === 'ambas') : []
}

// Link embebible de YouTube (watch, youtu.be, shorts); el resto se muestra como link.
export function embebible(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/)
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null
}

export async function videosDe(unidad: string) {
  const { data } = await sbAdmin().from('videos_unidad').select('id, titulo, url, profiles(nombre)').eq('unidad', unidad).order('created_at')
  return (data ?? []) as unknown as { id: string; titulo: string; url: string; profiles: { nombre: string | null } | null }[]
}
