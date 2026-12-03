import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { usuario } from '@/lib/supabase/server'
import { ejercicios } from '@/lib/practica'
import { unidadesConAcceso } from '@/lib/acceso'
import { UNIDADES } from '@/lib/unidades'
import PracticaInteractiva from '@/components/PracticaInteractiva'

export default async function Practica({ params }: { params: Promise<{ unidad: string }> }) {
  const codigo = (await params).unidad.toUpperCase()
  if (!/^[MF]\d$/.test(codigo) || !UNIDADES[codigo]) notFound()
  const { s, user, perfil } = await usuario()
  if (!user) redirect('/login')

  const acceso = await unidadesConAcceso(s, user.id, perfil?.rol)
  if (!acceso.includes(codigo)) {
    return (
      <main>
        <h1>Práctica de {codigo}: {UNIDADES[codigo]}</h1>
        <p className="card">La práctica viene con la unidad. <Link href={`/temario/${codigo}`}>Mirá qué incluye</Link> o <Link href={`/tienda?unidades=${codigo}`}>conseguila en la tienda</Link>.</p>
      </main>
    )
  }

  const lista = ejercicios(codigo)
  const { data } = await s.from('practica').select('numero, correcto').eq('user_id', user.id).eq('unidad', codigo)
  const inicial = Object.fromEntries((data ?? []).map((r: { numero: number; correcto: boolean }) => [r.numero, r.correcto]))

  return (
    <main>
      <p><Link href={`/material/${codigo}`}>Volver a la teoría de {codigo}</Link></p>
      <h1>Práctica: {UNIDADES[codigo]}</h1>
      <p className="lead">Escribí tu resultado y la página te dice si está bien. Los ejercicios de planteo o con gráfico los resolvés en el cuaderno y comparás con la respuesta.</p>
      {lista.length ? <PracticaInteractiva lista={lista} inicial={inicial} /> : <p className="card">Esta unidad todavía no tiene ejercicios cargados.</p>}
    </main>
  )
}
