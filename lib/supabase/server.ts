import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

export async function sb() {
  const store = await cookies()
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list: { name: string; value: string; options?: any }[]) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options))
        } catch {}
      },
    },
  })
}

// Solo en servidor: saltea RLS. Usar para webhooks y operaciones de sistema.
export function sbAdmin() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  })
}

export type Perfil = {
  id: string; nombre: string | null; whatsapp: string | null; rol: 'alumno' | 'profe' | 'admin'
  fecha_examen: string | null; solo_matematica: boolean
  profe_id: string | null; foto_url: string | null; bio: string | null; email_familia: string | null
}

export async function usuario() {
  const s = await sb()
  const { data: { user } } = await s.auth.getUser()
  if (!user) return { s, user: null, perfil: null as Perfil | null }
  const { data: perfil } = await s.from('profiles').select('*').eq('id', user.id).single()
  return { s, user, perfil: perfil as Perfil | null }
}

// Suma de compras aprobadas que no son el programa: se descuenta del programa.
export async function saldoAcumulado(userId: string) {
  const { data } = await sbAdmin()
    .from('compras')
    .select('monto_ars, productos!inner(tipo)')
    .eq('user_id', userId)
    .eq('estado', 'aprobada')
    .neq('productos.tipo', 'programa')
  return (data ?? []).reduce((t, c) => t + c.monto_ars, 0)
}

// El programa nunca baja de la mitad de su precio.
export function precioPrograma(precio: number, saldo: number) {
  return Math.max(precio - saldo, Math.round(precio / 2))
}
