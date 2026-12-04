import { NextResponse } from 'next/server'
import { publicarPendientes, renovarToken } from '@/lib/instagram'

// Vercel Cron lo llama todos los días a las 18 (hora argentina). Publica solo lo aprobado en /admin/redes.
export const maxDuration = 300

export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'no autorizado' }, { status: 401 })
  }
  const renovado = await renovarToken().catch(() => false)
  const hecho = await publicarPendientes()
  return NextResponse.json({ ok: true, renovado, hecho })
}
