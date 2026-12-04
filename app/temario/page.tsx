import Link from 'next/link'
import { UNIDADES } from '@/lib/unidades'
import { temario } from '@/lib/temario'
import IngresoChips from '@/components/IngresoChips'

export const metadata = { title: 'Temario | Academia Parábola', description: 'Qué incluye cada módulo de matemática y física para el ingreso a la UNS y la UTN.' }

export default function Temario() {
  const codigos = Object.keys(UNIDADES).filter((c) => c !== 'RES')
  const fichas = codigos.map((c) => ({ c, t: temario(c) }))
  const grupo = (pref: string, titulo: string) => (
    <section>
      <h2>{titulo}</h2>
      <div className="lista-temario">
        {fichas.filter(({ c }) => c.startsWith(pref)).map(({ c, t }) => (
          <Link key={c} href={`/temario/${c}`} className="item-temario">
            <span className="codigo">{c}</span>
            <span>
              <b>{t?.titulo.replace(/^\d+\.\s*/, '') ?? UNIDADES[c]}</b>
              {t && t.temas.length > 0 && <span className="nota">{t.temas.slice(0, 4).join(', ')}{t.temas.length > 4 ? ' y más' : ''}</span>}
              {pref !== 'SIM' && <IngresoChips unidad={c} />}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
  return (
    <main>
      <h1>Temario</h1>
      <p className="prosa">Revisamos los cuadernillos oficiales de ingreso de la UNS y de la UTN: cada módulo indica si entra en tu examen, si entra solo una parte o si es complementario.</p>
      <p className="prosa">Cada módulo trae teoría explicada con ejemplos, ejercicios resueltos paso a paso y ejercicios para practicar con sus respuestas. Entrá a cualquiera para ver los temas, la ficha de resumen y un ejercicio resuelto de muestra.</p>
      {grupo('M', 'Matemática')}
      {grupo('F', 'Física')}
      {grupo('SIM', 'Trabajos prácticos')}
      <p style={{ marginTop: 28 }}>¿No sabés por dónde empezar? <Link href="/diagnostico">Hacé el diagnóstico gratis</Link> y te decimos qué módulos te conviene estudiar.</p>
    </main>
  )
}
