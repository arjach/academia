import Link from 'next/link'
import { MARCA } from '@/lib/marca'

const PASOS = [
  ['Hacé el diagnóstico gratis', '24 preguntas, unos 15 minutos. Ves qué unidades tenés firmes y cuáles no, con la explicación de cada error.'],
  ['Estudiá solo lo que te falta', 'Recibís un plan semana a semana hasta tu examen y comprás los packs de las unidades flojas, no un curso entero.'],
  ['Una profe corrige tu trabajo', 'Subís tus simulacros resueltos (foto o PDF) y una profesora te devuelve por escrito dónde fallaste y qué repasar.'],
]

const FAQ = [
  ['¿Para qué ingreso sirve?', 'Está pensado para el ingreso a la UNS y a la UTN Bahía Blanca: matemática (números, álgebra, ecuaciones, funciones, logaritmos, trigonometría y geometría) y física (cinemática, dinámica, energía, hidrostática, calor, electricidad y óptica). Si tu carrera no tiene física, usás solo matemática.'],
  ['¿Las clases son en vivo?', 'Casi todo es a tu ritmo: material, ejercicios y correcciones. En el programa completo hay además una clase grupal en vivo por semana, que queda grabada.'],
  ['¿Quién corrige?', 'Profesoras de matemática y física. No es una corrección automática: leen tu resolución y te dicen qué hacer distinto.'],
  ['¿Y si ya compré packs y después quiero el programa?', 'Todo lo que pagaste se descuenta del programa completo. Nada se pierde.'],
  ['¿Cómo pago?', 'Con Mercado Pago: tarjeta, débito, dinero en cuenta o efectivo. El acceso se habilita apenas se acredita el pago.'],
  ['¿Tengo que estar en Bahía Blanca?', 'No, es todo online. Solo necesitás celular o computadora.'],
]

export default function Home() {
  const wa = MARCA.whatsapp && `https://wa.me/${MARCA.whatsapp}?text=${encodeURIComponent('Hola, quiero consultar por el ingreso')}`
  return (
    <main>
      <section className="hero">
        <h1>Llegá al ingreso sabiendo qué estudiar</h1>
        <p className="lead">{MARCA.bajada}. Diagnóstico gratis, material completo y profesoras que corrigen tu trabajo.</p>
        <Link className="btn grande" href="/diagnostico">Hacer el diagnóstico gratis</Link>
        <p className="nota">Sin registrarte · 15 minutos · resultado al instante</p>
      </section>

      <section>
        <h2>El problema no es estudiar poco</h2>
        <p>
          La mayoría de los que no aprueban el ingreso estudiaron. Repasaron lo que ya sabían, se trabaron con los mismos errores
          de siempre (signos, fracciones, despejes) y nadie les marcó dónde estaba la falla. Mirar videos o pedirle la respuesta a una
          app no lo resuelve: necesitás saber qué te falta y que alguien corrija cómo lo resolvés.
        </p>
      </section>

      <section>
        <h2>Cómo funciona</h2>
        <div className="grid">
          {PASOS.map(([t, d], i) => (
            <div key={t} className="card"><p className="num">{i + 1}</p><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>

      <section>
        <h2>Empezá con poco y sumá lo que necesites</h2>
        <div className="grid">
          <div className="card"><h3>Diagnóstico</h3><p className="precio">Gratis</p><p>Resultado por unidad, explicación de cada error y plan de estudio.</p></div>
          <div className="card"><h3>Packs por unidad</h3><p>Teoría clara, ejercicios resueltos paso a paso y práctica con respuestas. Comprás solo las unidades que te faltan.</p></div>
          <div className="card"><h3>Simulacros y corrección</h3><p>Simulacros con formato de examen. Si querés, una profe corrige el tuyo y te devuelve qué repasar.</p></div>
          <div className="card destacado"><h3>Programa completo · 10 semanas</h3><p>Todo el material, corrección semanal, clase grupal en vivo y simulacros. Lo que ya pagaste se descuenta.</p></div>
        </div>
        <p><Link href="/tienda">Ver precios</Link></p>
      </section>

      <section className="card">
        <h2>Quiénes corrigen</h2>
        <p>
          Profesoras de matemática y de física con experiencia en secundaria y en preparación para el ingreso. Arman el material,
          corrigen las entregas y dan las clases en vivo. Cada devolución es personal: qué hiciste bien, dónde está el error y qué ejercicios hacer.
        </p>
      </section>

      <section>
        <h2>Preguntas frecuentes</h2>
        {FAQ.map(([p, r]) => (
          <details key={p} className="card"><summary><b>{p}</b></summary><p>{r}</p></details>
        ))}
      </section>

      <section className="hero">
        <h2>¿Cuánto te falta para el ingreso?</h2>
        <p>Averigualo en 15 minutos, gratis.</p>
        <Link className="btn grande" href="/diagnostico">Empezar el diagnóstico</Link>
        {wa && <p><a href={wa}>O escribinos por WhatsApp</a></p>}
      </section>
    </main>
  )
}
