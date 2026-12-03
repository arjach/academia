import { NextResponse } from 'next/server'
import { enviarCurso } from '@/lib/curso-envio'
import { recordarClasesAbiertas } from '@/lib/clases-abiertas'
import { avisarInactivos, checkinDelViernes, informesMensuales, mensajesDelLunes } from '@/lib/informes'

// Vercel Cron lo llama una vez por día (vercel.json). Vercel manda "Authorization: Bearer CRON_SECRET".
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'no autorizado' }, { status: 401 })
  }
  const ahora = new Date()
  const tz = 'America/Argentina/Buenos_Aires'
  const dia = ahora.toLocaleDateString('en-US', { timeZone: tz, weekday: 'short' })
  const diaDelMes = Number(ahora.toLocaleDateString('en-US', { timeZone: tz, day: 'numeric' }))

  const hecho: Record<string, number> = { inactivos: await avisarInactivos(), curso: await enviarCurso(), claseAbierta: await recordarClasesAbiertas() }
  if (dia === 'Mon') hecho.lunes = await mensajesDelLunes()
  if (dia === 'Fri') hecho.viernes = await checkinDelViernes()
  if (diaDelMes === 1) hecho.informes = await informesMensuales()
  return NextResponse.json({ ok: true, dia, hecho })
}
