import Link from 'next/link'
import { notFound } from 'next/navigation'
import Juego from '@/components/juegos'
import { JUEGOS_INFO } from '@/lib/juegos'
import { MARCA } from '@/lib/marca'
import { UNIDADES } from '@/lib/unidades'

export function generateStaticParams() {
  return JUEGOS_INFO.map((j) => ({ juego: j.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ juego: string }> }) {
  const id = (await params).juego
  const j = JUEGOS_INFO.find((x) => x.id === id)
  return j ? { title: `${j.titulo} | ${MARCA.nombre}`, description: j.bajada } : {}
}

export default async function PaginaJuego({ params }: { params: Promise<{ juego: string }> }) {
  const id = (await params).juego
  const j = JUEGOS_INFO.find((x) => x.id === id)
  if (!j) notFound()
  const otros = JUEGOS_INFO.filter((x) => x.id !== id)
  return (
    <main>
      <p><Link href="/juegos">Todos los juegos</Link></p>
      <Juego id={id} />
      {j.unidad && (
        <p className="card">
          Este juego sale de <b>{j.unidad}: {UNIDADES[j.unidad]}</b>. <Link href={`/temario/${j.unidad}`}>Mirá qué tiene la unidad completa</Link> o <Link href="/diagnostico">hacé el diagnóstico gratis</Link> para saber si te conviene estudiarla.
        </p>
      )}
      <h2>Otros juegos</h2>
      <ul className="juegos-otros">
        {otros.map((o) => <li key={o.id}><Link href={`/juegos/${o.id}`}>{o.titulo}</Link>: {o.bajada}</li>)}
      </ul>
    </main>
  )
}
