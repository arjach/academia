'use server'
import { revalidatePath } from 'next/cache'
import { usuario } from '@/lib/supabase/server'
import { registrarActividad } from '@/lib/seguimiento'

export async function guardarPractica(unidad: string, numero: number, correcto: boolean) {
  const { s, user } = await usuario()
  if (!user) return
  await s.from('practica').upsert({ user_id: user.id, unidad, numero, correcto, updated_at: new Date().toISOString() })
  await registrarActividad(user.id)
  revalidatePath('/panel')
}

export async function guardarTp(unidades: string[], correctas: number, total: number, segundos: number) {
  const { s, user } = await usuario()
  if (!user) return
  await s.from('tp_online').insert({ user_id: user.id, unidades, correctas, total, segundos })
  await registrarActividad(user.id)
  revalidatePath('/panel')
  revalidatePath('/tp-online')
}
