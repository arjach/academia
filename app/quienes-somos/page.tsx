import Link from 'next/link'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { MARCA, linkWhatsapp } from '@/lib/marca'

export const metadata = {
  title: `Quiénes somos | ${MARCA.nombre}`,
  description: 'Una familia de Bahía Blanca que enseña matemática y física: Patricia y Romina Pérez, profesoras, y Juan Pablo, que armó la plataforma.',
}

type Persona = { id: string; nombre: string; rol: string; vinculo: string; texto: string; iniciales: string }

const PROFES: Persona[] = [
  {
    id: 'patricia',
    nombre: 'Patricia Pérez',
    rol: 'Profesora',
    vinculo: 'Mamá de Juan Pablo',
    iniciales: 'PP',
    texto:
      'Docente jubilada. Pasó su vida en el aula y nunca dejó de enseñar: hoy sigue dando clases particulares a la manera de siempre, sentada al lado, con el cuaderno abierto y el tiempo que haga falta.',
  },
  {
    id: 'romina',
    nombre: 'Romina Pérez',
    rol: 'Profesora',
    vinculo: 'Hermana de Patricia · Tía de Juan Pablo',
    iniciales: 'RP',
    texto:
      'Docente. Como su hermana, da clases particulares a la manera tradicional, explicando cara a cara hasta que el ejercicio sale. Junto con Patricia, es quien corrige lo que entregás.',
  },
]

const JUAMPI: Persona = {
  id: 'juanpablo',
  nombre: 'Juan Pablo Aranda',
  rol: 'Detrás de escena',
  vinculo: 'Hijo de Patricia · Sobrino de Romina',
  iniciales: 'JP',
  texto:
    'No da clases. Creció viendo a su mamá y a su tía enseñar, y les propuso llevar lo que hacen a algo más ordenado y más fácil de aprovechar: la plataforma, los juegos y los videos son su parte.',
}

// Si existe public/equipo/<id>.jpg se muestra la foto; si no, las iniciales.
function Retrato({ p, chico = false }: { p: Persona; chico?: boolean }) {
  const foto = existsSync(path.join(process.cwd(), 'public', 'equipo', `${p.id}.jpg`))
  return foto ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={`qs-retrato${chico ? ' chico' : ''}`} src={`/equipo/${p.id}.jpg`} alt={`Foto de ${p.nombre}`} />
  ) : (
    <div className={`qs-retrato qs-iniciales${chico ? ' chico' : ''}`} aria-hidden="true">
      {p.iniciales}
    </div>
  )
}

export default function QuienesSomos() {
  const wa = linkWhatsapp('Hola, leí quiénes son y quería hacerles una consulta.')
  return (
    <main className="qs">
      <section className="qs-intro">
        <h1>Somos una familia que enseña</h1>
        <p className="qs-bajada">
          Academia Parábola nació en una mesa familiar de Bahía Blanca. Patricia y Romina dan clases particulares como se hizo
          siempre: un cuaderno, un lápiz y alguien al lado que te explica hasta que sale. Juan Pablo, hijo de Patricia, les
          propuso llevar eso a algo más profesional, sin perder lo que hace que una clase con ellas funcione.
        </p>
      </section>

      <section className="qs-profes" aria-label="Las profesoras">
        {PROFES.map((p) => (
          <article key={p.id} className="qs-persona">
            <Retrato p={p} />
            <div>
              <p className="qs-rol">{p.rol}</p>
              <h2>{p.nombre}</h2>
              <p className="qs-vinculo">{p.vinculo}</p>
              <p>{p.texto}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="qs-persona qs-juampi" aria-label="Detrás de escena">
        <Retrato p={JUAMPI} chico />
        <div>
          <p className="qs-rol">{JUAMPI.rol}</p>
          <h2>{JUAMPI.nombre}</h2>
          <p className="qs-vinculo">{JUAMPI.vinculo}</p>
          <p>{JUAMPI.texto}</p>
        </div>
      </section>

      <section className="qs-porque">
        <h2>Por qué lo hicimos</h2>
        <p>
          Porque una clase particular cambia mucho, pero no todos pueden tener una profe al lado tres veces por semana. Queríamos
          que cualquier chico que rinde el ingreso sepa por dónde empezar, practique con ejercicios que se corrigen al instante
          y, cuando se traba, tenga a una de nosotras del otro lado.
        </p>
      </section>

      <section className="qs-promesas" aria-label="Lo que no cambia">
        <h2>Lo que no cambia</h2>
        <ul>
          <li>
            <b>Detrás de cada corrección hay una profe.</b> Tus trabajos prácticos los leen Patricia o Romina, no una máquina.
          </li>
          <li>
            <b>Podés preguntar.</b> Mandás la foto del ejercicio donde te trabaste y te respondemos.
          </li>
          <li>
            <b>Seguimos dando clases en persona,</b> en {MARCA.domicilio}.
          </li>
        </ul>
      </section>

      <section className="qs-cierre">
        <p>¿Querés empezar? El diagnóstico es gratis y dura 15 minutos.</p>
        <div className="qs-botones">
          <Link className="btn grande" href="/diagnostico">
            Hacer el diagnóstico
          </Link>
          {wa && (
            <a className="btn sec grande" href={wa} target="_blank" rel="noopener">
              Escribirnos por WhatsApp
            </a>
          )}
        </div>
      </section>
    </main>
  )
}
